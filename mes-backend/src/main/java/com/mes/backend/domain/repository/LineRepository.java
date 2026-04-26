package com.mes.backend.domain.repository;

import com.mes.backend.domain.entity.Line;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface LineRepository extends JpaRepository<Line, Long> {
    Optional<Line> findByLineNumber(Integer lineNumber);
}
