using BookManagement.DTOs;

namespace BookManagement.Services;

public interface IOrderService
{
    Task<IEnumerable<OrderDto>> GetAllAsync();
    Task<OrderDto?> GetByIdAsync(int id);
    Task<OrderDto> CreateAsync(CreateOrderDto dto);
    Task<OrderDto?> UpdateStatusAsync(int id, UpdateOrderStatusDto dto);
    Task<OrderDto?> UpdateAsync(int id, UpdateOrderDto dto);
    Task<bool> ReorderItemAsync(int orderId, int itemId);
    Task<string?> AssignItemAsync(int orderId, int itemId);
    Task<bool> DeleteAsync(int id);
}
