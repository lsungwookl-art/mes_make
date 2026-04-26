package com.mes.backend.api.controller;

import com.mes.backend.api.dto.ApiResponse;
import com.mes.backend.api.dto.WorkStandardDto;
import com.mes.backend.domain.service.WorkStandardService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

/**
 * 작업표준서 PDF REST 컨트롤러
 *
 * GET  /standards/{partNo}/exists  → 파일 존재 여부 확인
 * GET  /standards/{partNo}         → PDF 스트리밍 (inline)
 * POST /standards/{partNo}         → PDF 업로드
 */
@RestController
@RequestMapping("/standards")
@RequiredArgsConstructor
public class WorkStandardController {

    private final WorkStandardService workStandardService;

    /**
     * 파일 존재 여부 확인
     * 응답: { exists: true/false, url: "http://.../api/standards/{partNo}" | null }
     */
    @GetMapping("/{partNo}/exists")
    public ResponseEntity<ApiResponse<WorkStandardDto.ExistsResponse>> exists(
            @PathVariable String partNo,
            HttpServletRequest request) {

        // 요청 서버 base URL 동적 조회 (localhost vs 운영서버 구분)
        String scheme    = request.getScheme();
        String serverName = request.getServerName();
        int    port      = request.getServerPort();
        String contextPath = request.getContextPath();
        String baseUrl   = scheme + "://" + serverName + ":" + port + contextPath;

        WorkStandardDto.ExistsResponse result = workStandardService.checkExists(partNo, baseUrl);
        return ResponseEntity.ok(ApiResponse.ok(result));
    }

    /**
     * PDF 스트리밍 (inline — 브라우저에서 바로 표시)
     * Content-Type: application/pdf
     * Content-Disposition: inline; filename="{partNo}.pdf"
     */
    @GetMapping("/{partNo}")
    public ResponseEntity<Resource> streamPdf(@PathVariable String partNo) {
        Resource resource = workStandardService.loadPdfResource(partNo);

        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(
                    HttpHeaders.CONTENT_DISPOSITION,
                    "inline; filename=\"" + partNo + ".pdf\""
                )
                .body(resource);
    }

    /**
     * PDF 업로드
     * multipart/form-data, form field 이름: file
     */
    @PostMapping(value = "/{partNo}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<Void>> upload(
            @PathVariable String partNo,
            @RequestParam("file") MultipartFile file) {

        workStandardService.uploadPdf(partNo, file);
        return ResponseEntity.ok(ApiResponse.ok(null, "작업표준서가 업로드되었습니다: " + partNo));
    }
}
