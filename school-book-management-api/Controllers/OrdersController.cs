using BookManagement.DTOs;
using BookManagement.Services;
using Microsoft.AspNetCore.Mvc;

namespace BookManagement.Controllers;

[ApiController]
[Route("api/[controller]")]
public class OrdersController(IOrderService service) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IEnumerable<OrderDto>>> GetAll() =>
        Ok(await service.GetAllAsync());

    [HttpGet("{id}")]
    public async Task<ActionResult<OrderDto>> GetById(int id)
    {
        var o = await service.GetByIdAsync(id);
        return o is null ? NotFound() : Ok(o);
    }

    [HttpPost]
    public async Task<ActionResult<OrderDto>> Create(CreateOrderDto dto)
    {
        var o = await service.CreateAsync(dto);
        return CreatedAtAction(nameof(GetById), new { id = o.Id }, o);
    }

    [HttpPut("{id}/status")]
    public async Task<ActionResult<OrderDto>> UpdateStatus(int id, UpdateOrderStatusDto dto)
    {
        var o = await service.UpdateStatusAsync(id, dto);
        return o is null ? NotFound() : Ok(o);
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<OrderDto>> Update(int id, UpdateOrderDto dto)
    {
        var o = await service.UpdateAsync(id, dto);
        return o is null ? NotFound() : Ok(o);
    }

    [HttpPost("{orderId}/items/{itemId}/reorder")]
    public async Task<ActionResult> ReorderItem(int orderId, int itemId)
    {
        var success = await service.ReorderItemAsync(orderId, itemId);
        return success ? Ok() : NotFound();
    }

    [HttpPost("{orderId}/items/{itemId}/assign")]
    public async Task<ActionResult> AssignItem(int orderId, int itemId)
    {
        var error = await service.AssignItemAsync(orderId, itemId);
        return error is null ? Ok() : BadRequest(new { message = error });
    }

    [HttpDelete("{id}")]
    public async Task<ActionResult> Delete(int id)
    {
        var success = await service.DeleteAsync(id);
        return success ? NoContent() : NotFound();
    }
}
