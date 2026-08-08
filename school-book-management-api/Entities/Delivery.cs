namespace BookManagement.Entities;

public class Delivery
{
    public int Id { get; set; }
    public string DeliveryId { get; set; } = string.Empty;
    public string OrderId { get; set; } = string.Empty;
    public int ClientId { get; set; }
    public Client Client { get; set; } = null!;
    public string? DcNumber { get; set; }
    public string? City { get; set; }
    public DateTime? DispatchDate { get; set; }
    public DateTime? DeliveryDate { get; set; }
    public int Books { get; set; }
    public decimal Amount { get; set; }
    public string Status { get; set; } = "Pending";
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
