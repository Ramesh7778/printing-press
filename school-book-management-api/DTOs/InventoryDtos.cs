namespace BookManagement.DTOs;

public record InventoryDto(int Id, int BookId, string BookCode, string BookTitle, string Class, string? Medium, int StockQty, int MaxStock, string Status, decimal StockPercent);
public record UpdateInventoryDto(int MaxStock);
public record UpdateStockDto(int StockQty, string Status);
