namespace BookManagement.Entities;

public class Inventory
{
    public int Id { get; set; }
    public int BookId { get; set; }
    public Book Book { get; set; } = null!;
    public int StockQty { get; set; }
    public int MaxStock { get; set; } = 100;
    public string Status { get; set; } = "Available";
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
