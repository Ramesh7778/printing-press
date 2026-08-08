namespace BookManagement.Entities;

public class Invoice
{
    public int Id { get; set; }
    public string InvoiceId { get; set; } = string.Empty;
    public string OrderId { get; set; } = string.Empty;
    public int ClientId { get; set; }
    public Client Client { get; set; } = null!;
    public string? DcNumber { get; set; }
    public DateTime Date { get; set; } = DateTime.UtcNow;
    public DateTime DueDate { get; set; }
    public decimal Amount { get; set; }
    public decimal Paid { get; set; }
    public decimal Balance { get; set; }
    public string Status { get; set; } = "Unpaid";
}
