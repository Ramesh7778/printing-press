namespace BookManagement.DTOs;

public record InvoiceDto(int Id, string InvoiceId, string OrderId, int ClientId, string ClientName, string? DcNumber, DateTime Date, DateTime DueDate, decimal Amount, decimal Paid, decimal Balance, string Status);
public record CreateInvoiceDto(string OrderId, int ClientId, string? DcNumber, DateTime DueDate, decimal Amount);
public record UpdateInvoiceDto(decimal Paid, string Status);
