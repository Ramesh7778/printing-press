using BookManagement.DTOs;

namespace BookManagement.Services;

public interface IInvoiceService
{
    Task<IEnumerable<InvoiceDto>> GetAllAsync();
    Task<InvoiceDto?> GetByIdAsync(int id);
    Task<InvoiceDto> CreateAsync(CreateInvoiceDto dto);
    Task<InvoiceDto?> RecordPaymentAsync(int id, UpdateInvoiceDto dto);
    Task<bool> DeleteAsync(int id);
}
