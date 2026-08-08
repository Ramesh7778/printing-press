namespace BookManagement.Entities;

public class OrderItem
{
    public int Id { get; set; }
    public int OrderId { get; set; }
    public Order Order { get; set; } = null!;
    public string BookTitle { get; set; } = string.Empty;
    public int Quantity { get; set; }
    public decimal Mrp { get; set; }
    public decimal PressCost { get; set; }
    public bool IsReordered { get; set; } = false;
    public bool IsCompleted { get; set; } = false;
    public bool IsAssigned { get; set; } = false;
}
