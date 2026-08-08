using System;

namespace BookManagement.DTOs;

public record ReturnDto(int Id, int ClientId, string ClientName, int BookId, string BookTitle, int Quantity, string Reason, decimal RefundAmount, DateTime Date, string? OrderId = null, string? DcNumber = null, decimal? UnitCost = null);
public record CreateReturnDto(int ClientId, int BookId, int Quantity, string Reason, string? OrderId = null, string? DcNumber = null, decimal? UnitCost = null);
