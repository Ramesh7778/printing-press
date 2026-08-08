using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BookManagement.Migrations
{
    /// <inheritdoc />
    public partial class AddPrintingPressToOrder : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "PrintingPressId",
                table: "Orders",
                type: "INTEGER",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_Orders_PrintingPressId",
                table: "Orders",
                column: "PrintingPressId");

            migrationBuilder.AddForeignKey(
                name: "FK_Orders_Clients_PrintingPressId",
                table: "Orders",
                column: "PrintingPressId",
                principalTable: "Clients",
                principalColumn: "Id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Orders_Clients_PrintingPressId",
                table: "Orders");

            migrationBuilder.DropIndex(
                name: "IX_Orders_PrintingPressId",
                table: "Orders");

            migrationBuilder.DropColumn(
                name: "PrintingPressId",
                table: "Orders");
        }
    }
}
