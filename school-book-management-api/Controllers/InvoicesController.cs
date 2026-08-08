using BookManagement.DTOs;
using BookManagement.Services;
using Microsoft.AspNetCore.Mvc;

namespace BookManagement.Controllers;

[ApiController]
[Route("api/[controller]")]
public class InvoicesController(IInvoiceService service) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IEnumerable<InvoiceDto>>> GetAll() =>
        Ok(await service.GetAllAsync());

    [HttpGet("{id}")]
    public async Task<ActionResult<InvoiceDto>> GetById(int id)
    {
        var i = await service.GetByIdAsync(id);
        return i is null ? NotFound() : Ok(i);
    }

    [HttpPost]
    public async Task<ActionResult<InvoiceDto>> Create(CreateInvoiceDto dto)
    {
        var i = await service.CreateAsync(dto);
        return CreatedAtAction(nameof(GetById), new { id = i.Id }, i);
    }

    [HttpPut("{id}/payment")]
    public async Task<ActionResult<InvoiceDto>> RecordPayment(int id, UpdateInvoiceDto dto)
    {
        var i = await service.RecordPaymentAsync(id, dto);
        return i is null ? NotFound() : Ok(i);
    }

    [HttpDelete("{id}")]
    public async Task<ActionResult> Delete(int id)
    {
        var success = await service.DeleteAsync(id);
        return success ? NoContent() : NotFound();
    }
}
