package com.mes.backend.domain.service;

import com.mes.backend.api.dto.WorkStandardDto;
import com.mes.backend.domain.entity.WorkStandard;
import com.mes.backend.domain.repository.WorkStandardRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;

/**
 * 작업표준서 서비스 (단일 책임)
 * - 파일 존재 확인, PDF 스트리밍, PDF 업로드 세 기능만 담당
 */
@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class WorkStandardService {

    private final WorkStandardRepository workStandardRepository;

    @Value("${standards.path}")
    private String standardsPath;

    // ── 파일명 규칙: {partNo}.pdf (예: HAV-2241.pdf) ──────────────
    private String toFileName(String partNo) {
        return partNo + ".pdf";
    }

    private Path toFilePath(String partNo) {
        return Paths.get(standardsPath).resolve(toFileName(partNo)).normalize();
    }

    /**
     * GET /standards/{partNo}/exists
     * DB 레코드 존재 여부 + 실제 파일 존재 여부를 AND 조건으로 확인
     */
    public WorkStandardDto.ExistsResponse checkExists(String partNo, String baseUrl) {
        boolean dbExists = workStandardRepository.existsByPartNo(partNo);
        boolean fileExists = dbExists && Files.exists(toFilePath(partNo));

        String pdfUrl = fileExists ? baseUrl + "/standards/" + partNo : null;

        log.debug("표준서 존재 확인 - partNo: {}, exists: {}", partNo, fileExists);
        return WorkStandardDto.ExistsResponse.builder()
                .partNo(partNo)
                .exists(fileExists)
                .url(pdfUrl)
                .build();
    }

    /**
     * GET /standards/{partNo} → Resource (PDF 스트리밍)
     * Content-Disposition: inline 으로 브라우저에서 바로 표시
     */
    public Resource loadPdfResource(String partNo) {
        Path filePath = toFilePath(partNo);
        if (!Files.exists(filePath)) {
            throw new IllegalArgumentException("작업표준서를 찾을 수 없습니다: " + partNo);
        }
        try {
            Resource resource = new UrlResource(filePath.toUri());
            if (!resource.isReadable()) {
                throw new IllegalArgumentException("파일을 읽을 수 없습니다: " + partNo);
            }
            return resource;
        } catch (MalformedURLException e) {
            throw new IllegalStateException("파일 경로 오류: " + filePath, e);
        }
    }

    /**
     * POST /standards/{partNo} → PDF 업로드 저장
     * 1. 저장 디렉토리 생성 (없으면 자동)
     * 2. {partNo}.pdf 로 저장 (덮어쓰기 허용)
     * 3. DB 레코드 upsert
     */
    @Transactional
    public void uploadPdf(String partNo, MultipartFile file) {
        // 파일 유형 검증
        String originalFilename = file.getOriginalFilename();
        if (originalFilename == null || !originalFilename.toLowerCase().endsWith(".pdf")) {
            throw new IllegalArgumentException("PDF 파일만 업로드할 수 있습니다.");
        }

        // 저장 디렉토리 생성
        Path dirPath = Paths.get(standardsPath);
        try {
            Files.createDirectories(dirPath);
        } catch (IOException e) {
            throw new IllegalStateException("저장 디렉토리를 생성할 수 없습니다: " + standardsPath, e);
        }

        // 파일을 {partNo}.pdf 로 저장 (같은 품번이면 덮어쓰기)
        Path targetPath = dirPath.resolve(toFileName(partNo)).normalize();
        try {
            Files.copy(file.getInputStream(), targetPath, StandardCopyOption.REPLACE_EXISTING);
            log.info("작업표준서 저장 완료 - partNo: {}, path: {}", partNo, targetPath);
        } catch (IOException e) {
            throw new IllegalStateException("파일 저장 실패: " + targetPath, e);
        }

        // DB upsert: 이미 있으면 경로 업데이트, 없으면 새로 저장
        WorkStandard standard = workStandardRepository.findByPartNo(partNo)
                .orElseGet(() -> WorkStandard.builder().partNo(partNo).build());
        standard.setFilePath(targetPath.toString());
        workStandardRepository.save(standard);
    }
}
