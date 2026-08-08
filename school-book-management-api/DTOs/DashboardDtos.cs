namespace BookManagement.DTOs;

public record DashboardStatsDto(
    ClientStatsDto Clients,
    BookStatsDto Books,
    InventoryStatsDto Inventory,
    OrderStatsDto Orders,
    DeliveryStatsDto Deliveries,
    InvoiceStatsDto Invoices
);

public record ClientStatsDto(int Total, int Active, int Inactive, int CategoriesCount);
public record BookStatsDto(int Total, int Active, decimal AvgMrp);
public record InventoryStatsDto(int Total, int Available, int LowStock, int OutOfStock, int InProgress);
public record OrderStatsDto(int Total, int Pending, int Processing, int Approved, int Cancelled);
public record DeliveryStatsDto(int Total, int Pending, int Dispatched, int InTransit, int Delivered, int Returned);
public record InvoiceStatsDto(decimal TotalInvoiced, decimal TotalCollected, decimal TotalOutstanding, int OverdueCount);
