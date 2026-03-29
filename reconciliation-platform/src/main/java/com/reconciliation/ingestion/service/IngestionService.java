package com.reconciliation.ingestion.service;

import com.opencsv.CSVReader;
import com.reconciliation.audit.service.AuditService;
import com.reconciliation.ingestion.dto.IngestionResponse;
import com.reconciliation.ingestion.entity.Transaction;
import com.reconciliation.ingestion.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStreamReader;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.List;

/**
 * Handles CSV parsing and transaction persistence.
 * Supports multiple date formats for flexibility.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class IngestionService {

    private final TransactionRepository transactionRepository;
    private final AuditService auditService;

    // Common date formats to try when parsing
    private static final List<DateTimeFormatter> DATE_FORMATTERS = List.of(
            DateTimeFormatter.ofPattern("yyyy-MM-dd"),
            DateTimeFormatter.ofPattern("dd/MM/yyyy"),
            DateTimeFormatter.ofPattern("MM/dd/yyyy"),
            DateTimeFormatter.ofPattern("dd-MM-yyyy")
    );

    public IngestionResponse ingestCsv(MultipartFile file) {
        String fileName = file.getOriginalFilename();
        int total = 0, success = 0, failed = 0;
        List<Transaction> toSave = new ArrayList<>();

        try (CSVReader reader = new CSVReader(new InputStreamReader(file.getInputStream()))) {
            String[] headers = reader.readNext(); // skip header row
            if (headers == null) {
                throw new IllegalArgumentException("CSV file is empty.");
            }

            String[] row;
            while ((row = reader.readNext()) != null) {
                total++;
                try {
                    // Expect columns: date, amount, reference (order matters)
                    if (row.length < 3) {
                        log.warn("Row {} skipped: insufficient columns", total);
                        failed++;
                        continue;
                    }

                    LocalDate date = parseDate(row[0].trim());
                    BigDecimal amount = new BigDecimal(row[1].trim().replaceAll("[^\\d.\\-]", ""));
                    String reference = row[2].trim();

                    if (reference.isEmpty()) {
                        log.warn("Row {} skipped: empty reference", total);
                        failed++;
                        continue;
                    }

                    toSave.add(new Transaction(date, amount, reference, fileName));
                    success++;
                } catch (Exception e) {
                    log.warn("Row {} skipped due to parse error: {}", total, e.getMessage());
                    failed++;
                }
            }
        } catch (IllegalArgumentException e) {
            throw e;
        } catch (Exception e) {
            throw new RuntimeException("Failed to read CSV file: " + e.getMessage(), e);
        }

        transactionRepository.saveAll(toSave);
        log.info("Ingestion complete for {}: total={}, success={}, failed={}", fileName, total, success, failed);
        auditService.log("INGESTION", "FILE_UPLOADED",
                String.format("File '%s': %d stored, %d skipped", fileName, success, failed));
        return new IngestionResponse(total, success, failed, fileName);
    }

    /** Try multiple date formats until one works */
    private LocalDate parseDate(String dateStr) {
        for (DateTimeFormatter fmt : DATE_FORMATTERS) {
            try {
                return LocalDate.parse(dateStr, fmt);
            } catch (DateTimeParseException ignored) {
            }
        }
        throw new IllegalArgumentException("Unrecognized date format: " + dateStr);
    }
}
