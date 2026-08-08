using BookManagement.DTOs;
using BookManagement.Services;
using Microsoft.AspNetCore.Mvc;

namespace BookManagement.Controllers;

[ApiController]
[Route("api/[controller]")]
public class DeliveriesController(IDeliveryService service) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IEnumerable<DeliveryDto>>> GetAll() =>
        Ok(await service.GetAllAsync());

    [HttpGet("{id}")]
    public async Task<ActionResult<DeliveryDto>> GetById(int id)
    {
        var d = await service.GetByIdAsync(id);
        return d is null ? NotFound() : Ok(d);
    }

    [HttpPost]
    public async Task<ActionResult<DeliveryDto>> Create(CreateDeliveryDto dto)
    {
        var d = await service.CreateAsync(dto);
        return CreatedAtAction(nameof(GetById), new { id = d.Id }, d);
    }

    [HttpPut("{id}/status")]
    public async Task<ActionResult<DeliveryDto>> UpdateStatus(int id, UpdateDeliveryStatusDto dto)
    {
        var d = await service.UpdateStatusAsync(id, dto);
        return d is null ? NotFound() : Ok(d);
    }

    [HttpDelete("{id}")]
    public async Task<ActionResult> Delete(int id)
    {
        var success = await service.DeleteAsync(id);
        return success ? NoContent() : NotFound();
    }
}
