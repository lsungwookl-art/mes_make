package com.mes.backend.domain.repository;

import com.mes.backend.domain.entity.WorkStandard;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface WorkStandardRepository extends JpaRepository<WorkStandard, Long> {

    Optional<WorkStandard> findByPartNo(String partNo);

    boolean existsByPartNo(String partNo);
}
