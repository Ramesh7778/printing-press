using BookManagement.DTOs;

namespace BookManagement.Services;

public interface IInventoryService
{
    Task<IEnumerable<InventoryDto>> GetAllAsync();
    Task<InventoryDto?> GetByIdAsync(int id);
    Task<InventoryDto?> GetByBookIdAsync(int bookId);
    Task<InventoryDto?> UpdateMaxStockAsync(int id, UpdateInventoryDto dto);
    Task<InventoryDto?> UpdateStockAsync(int id, UpdateStockDto dto);
    Task<InventoryDto?> ReorderAsync(int id);
    Task<InventoryDto?> CompleteReorderAsync(int id);
}
