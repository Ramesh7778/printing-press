namespace BookManagement.DTOs;

public record OrderItemDto(int Id, string BookTitle, int Quantity, decimal Mrp, decimal Total, bool IsReordered, bool IsCompleted, bool IsAssigned, decimal PressCost = 0);
public record CreateOrderItemDto(string BookTitle, int Quantity, decimal Mrp, decimal PressCost = 0);

public record OrderDto(int Id, string OrderId, int ClientId, string ClientName, string? ClientContact, DateTime Date, int TotalBooks, decimal Amount, string Status, IEnumerable<OrderItemDto> Items, int? PrintingPressId = null, string? PrintingPressName = null);
public record CreateOrderDto(int ClientId, string Status, IEnumerable<CreateOrderItemDto> Items, string? OrderType = "new", int? PrintingPressId = null);
public record UpdateOrderStatusDto(string Status);
public record UpdateOrderDto(int ClientId, string Status, IEnumerable<CreateOrderItemDto> Items, int? PrintingPressId = null);
