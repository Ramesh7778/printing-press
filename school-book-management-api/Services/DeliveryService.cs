using BookManagement.DTOs;
using BookManagement.Entities;
using BookManagement.Repositories;

namespace BookManagement.Services;

public class DeliveryService(IDeliveryRepository repo, IRepository<Client> clientRepo) : IDeliveryService
{
    private static DeliveryDto ToDto(Delivery d) => new(
        d.Id,
        d.DeliveryId,
        d.OrderId,
        d.ClientId,
        d.Client?.Name ?? "Unknown Client",
        d.DcNumber,
        d.City,
        d.DispatchDate,
        d.DeliveryDate,
        d.Books,
        d.Amount,
        d.Status
    );

    public async Task<IEnumerable<DeliveryDto>> GetAllAsync()
    {
        var deliveries = await repo.GetAllWithClientsAsync();
        return deliveries.Select(ToDto);
    }

    public async Task<DeliveryDto?> GetByIdAsync(int id)
    {
        var deliveries = await repo.GetAllWithClientsAsync();
        var d = deliveries.FirstOrDefault(x => x.Id == id);
        return d is null ? null : ToDto(d);
    }

    public async Task<DeliveryDto> CreateAsync(CreateDeliveryDto dto)
    {
        var client = await clientRepo.GetByIdAsync(dto.ClientId);
        var all = await repo.GetAllAsync();
        var deliveryId = $"DEL-{2040 + all.Count() + 1}";

        var delivery = new Delivery
        {
            DeliveryId = deliveryId,
            OrderId = dto.OrderId,
            ClientId = dto.ClientId,
            DcNumber = dto.DcNumber,
            City = dto.City,
            DispatchDate = dto.DispatchDate,
            DeliveryDate = dto.DeliveryDate ?? DateTime.UtcNow,
            Books = dto.Books,
            Amount = dto.Amount,
            Status = "Delivered",
            CreatedAt = DateTime.UtcNow
        };

        var created = await repo.CreateAsync(delivery);

        // Fetch again to ensure client relationship is loaded
        var result = (await repo.GetAllWithClientsAsync()).FirstOrDefault(x => x.Id == created.Id);
        return ToDto(result ?? created);
    }

    public async Task<DeliveryDto?> UpdateStatusAsync(int id, UpdateDeliveryStatusDto dto)
    {
        var d = (await repo.GetAllWithClientsAsync()).FirstOrDefault(x => x.Id == id);
        if (d is null) return null;

        d.Status = dto.Status;
        if (dto.Status == "Delivered" && d.DeliveryDate == null)
        {
            d.DeliveryDate = DateTime.UtcNow;
        }

        await repo.UpdateAsync(d);
        return ToDto(d);
    }

    public async Task<bool> DeleteAsync(int id) => await repo.DeleteAsync(id);
}
