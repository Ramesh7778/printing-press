using BookManagement.Entities;
using Microsoft.EntityFrameworkCore;

namespace BookManagement.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<Book> Books => Set<Book>();
    public DbSet<Client> Clients => Set<Client>();
    public DbSet<Order> Orders => Set<Order>();
    public DbSet<OrderItem> OrderItems => Set<OrderItem>();
    public DbSet<Inventory> Inventories => Set<Inventory>();
    public DbSet<Delivery> Deliveries => Set<Delivery>();
    public DbSet<Invoice> Invoices => Set<Invoice>();
    public DbSet<ClientCategory> ClientCategories => Set<ClientCategory>();
    public DbSet<Return> Returns => Set<Return>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Order>()
            .HasOne(o => o.Client)
            .WithMany(c => c.Orders)
            .HasForeignKey(o => o.ClientId);

        modelBuilder.Entity<Order>()
            .HasOne(o => o.PrintingPress)
            .WithMany()
            .HasForeignKey(o => o.PrintingPressId);

        modelBuilder.Entity<OrderItem>()
            .HasOne(i => i.Order)
            .WithMany(o => o.Items)
            .HasForeignKey(i => i.OrderId);

        modelBuilder.Entity<Inventory>()
            .HasOne(i => i.Book)
            .WithOne()
            .HasForeignKey<Inventory>(i => i.BookId);

        modelBuilder.Entity<Delivery>()
            .HasOne(d => d.Client)
            .WithMany()
            .HasForeignKey(d => d.ClientId);

        modelBuilder.Entity<Invoice>()
            .HasOne(i => i.Client)
            .WithMany()
            .HasForeignKey(i => i.ClientId);

        modelBuilder.Entity<Book>()
            .Property(b => b.Mrp).HasColumnType("decimal(18,2)");

        modelBuilder.Entity<Order>()
            .Property(o => o.Amount).HasColumnType("decimal(18,2)");

        modelBuilder.Entity<OrderItem>()
            .Property(i => i.Mrp).HasColumnType("decimal(18,2)");
        modelBuilder.Entity<OrderItem>()
            .Property(i => i.PressCost).HasColumnType("decimal(18,2)");

        modelBuilder.Entity<Delivery>()
            .Property(d => d.Amount).HasColumnType("decimal(18,2)");

        modelBuilder.Entity<Invoice>()
            .Property(i => i.Amount).HasColumnType("decimal(18,2)");
        modelBuilder.Entity<Invoice>()
            .Property(i => i.Paid).HasColumnType("decimal(18,2)");
        modelBuilder.Entity<Invoice>()
            .Property(i => i.Balance).HasColumnType("decimal(18,2)");

        modelBuilder.Entity<Return>()
            .HasOne(r => r.Client)
            .WithMany()
            .HasForeignKey(r => r.ClientId);

        modelBuilder.Entity<Return>()
            .HasOne(r => r.Book)
            .WithMany()
            .HasForeignKey(r => r.BookId);

        modelBuilder.Entity<Return>()
            .Property(r => r.RefundAmount).HasColumnType("decimal(18,2)");
        modelBuilder.Entity<Return>()
            .Property(r => r.UnitCost).HasColumnType("decimal(18,2)");
    }
}
