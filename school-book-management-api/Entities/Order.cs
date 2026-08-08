namespace BookManagement.Entities;

public class Order
{
    public int Id { get; set; }
    public string OrderId { get; set; } = string.Empty;
    public int ClientId { get; set; }
    public Client Client { get; set; } = null!;
    public int? PrintingPressId { get; set; }
    public Client? PrintingPress { get; set; }
    public DateTime Date { get; set; } = DateTime.UtcNow;
    public int TotalBooks { get; set; }
    public decimal Amount { get; set; }
    public string Status { get; set; } = "Pending";
    public ICollection<OrderItem> Items { get; set; } = new List<OrderItem>();
}
