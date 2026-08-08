namespace BookManagement.DTOs;

public record DeliveryDto(int Id, string DeliveryId, string OrderId, int ClientId, string ClientName, string? DcNumber, string? City, DateTime? DispatchDate, DateTime? DeliveryDate, int Books, decimal Amount, string Status);
public record CreateDeliveryDto(string OrderId, int ClientId, string? DcNumber, string? City, DateTime? DispatchDate, DateTime? DeliveryDate, int Books, decimal Amount);
public record UpdateDeliveryStatusDto(string Status);
