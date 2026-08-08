using BookManagement.DTOs;
using BookManagement.Entities;
using BookManagement.Repositories;

namespace BookManagement.Services;

public class InvoiceService(IInvoiceRepository repo, IRepository<Client> clientRepo) : IInvoiceService
{
    private static InvoiceDto ToDto(Invoice i)
    {
        var status = i.Status;
        // Dynamically compute Overdue if status is not Paid/Partial and due date has passed
        if (status != "Paid" && i.Balance > 0 && i.DueDate < DateTime.UtcNow)
        {
            status = "Overdue";
        }
        
        return new InvoiceDto(
            i.Id,
            i.InvoiceId,
            i.OrderId,
            i.ClientId,
            i.Client?.Name ?? "Unknown Client",
            i.DcNumber,
            i.Date,
            i.DueDate,
            i.Amount,
            i.Paid,
            i.Balance,
            status
        );
    }

    public async Task<IEnumerable<InvoiceDto>> GetAllAsync()
    {
        var invoices = await repo.GetAllWithClientsAsync();
        return invoices.Select(ToDto);
    }

    public async Task<InvoiceDto?> GetByIdAsync(int id)
    {
        var invoices = await repo.GetAllWithClientsAsync();
        var i = invoices.FirstOrDefault(x => x.Id == id);
        return i is null ? null : ToDto(i);
    }

    public async Task<InvoiceDto> CreateAsync(CreateInvoiceDto dto)
    {
        var client = await clientRepo.GetByIdAsync(dto.ClientId);
        var all = await repo.GetAllAsync();
        var invoiceId = $"INV-{(80 + all.Count() + 1):D4}";

        var invoice = new Invoice
        {
            InvoiceId = invoiceId,
            OrderId = dto.OrderId,
            ClientId = dto.ClientId,
            DcNumber = dto.DcNumber,
            Date = DateTime.UtcNow,
            DueDate = dto.DueDate,
            Amount = dto.Amount,
            Paid = 0,
            Balance = dto.Amount,
            Status = "Unpaid"
        };

        var created = await repo.CreateAsync(invoice);

        // Fetch again to ensure client relationship is loaded
        var result = (await repo.GetAllWithClientsAsync()).FirstOrDefault(x => x.Id == created.Id);
        return ToDto(result ?? created);
    }

    public async Task<InvoiceDto?> RecordPaymentAsync(int id, UpdateInvoiceDto dto)
    {
        var i = (await repo.GetAllWithClientsAsync()).FirstOrDefault(x => x.Id == id);
        if (i is null) return null;

        i.Paid = dto.Paid;
        i.Balance = i.Amount - dto.Paid;
        i.Status = dto.Status;

        // Auto-resolve status if not explicitly overridden with a valid custom status
        if (string.IsNullOrEmpty(dto.Status) || dto.Status == "Unpaid" || dto.Status == "Paid" || dto.Status == "Partial")
        {
            if (i.Paid >= i.Amount)
            {
                i.Status = "Paid";
            }
            else if (i.Paid > 0)
            {
                i.Status = "Partial";
            }
            else
            {
                i.Status = i.DueDate < DateTime.UtcNow ? "Overdue" : "Unpaid";
            }
        }

        await repo.UpdateAsync(i);
        return ToDto(i);
    }

    public async Task<bool> DeleteAsync(int id) => await repo.DeleteAsync(id);
}
