using System;

namespace BookManagement.Entities;

public class Return
{
    public int Id { get; set; }
    public int ClientId { get; set; }
    public Client Client { get; set; } = null!;
    public int BookId { get; set; }
    public Book Book { get; set; } = null!;
    public int Quantity { get; set; }
    public string Reason { get; set; } = "Damage";
    public decimal RefundAmount { get; set; }
    public decimal? UnitCost { get; set; }
    public string? OrderId { get; set; }
    public string? DcNumber { get; set; }
    public DateTime Date { get; set; } = DateTime.UtcNow;
}
