using BookManagement.DTOs;

namespace BookManagement.Services;

public interface IDeliveryService
{
    Task<IEnumerable<DeliveryDto>> GetAllAsync();
    Task<DeliveryDto?> GetByIdAsync(int id);
    Task<DeliveryDto> CreateAsync(CreateDeliveryDto dto);
    Task<DeliveryDto?> UpdateStatusAsync(int id, UpdateDeliveryStatusDto dto);
    Task<bool> DeleteAsync(int id);
}
