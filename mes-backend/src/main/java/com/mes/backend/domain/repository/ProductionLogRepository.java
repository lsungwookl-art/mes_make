package com.mes.backend.domain.repository;

import com.mes.backend.domain.entity.ProductionLog;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductionLogRepository extends JpaRepository<ProductionLog, Long> {
}
