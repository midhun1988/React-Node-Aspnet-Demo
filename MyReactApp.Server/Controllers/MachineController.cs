using Microsoft.AspNetCore.Mvc;
using System.Data.SqlClient;
using MyReactApp.Server.Models; 

[ApiController]
[Route("api/[controller]")]
public class MachineController : ControllerBase
{
    private readonly IConfiguration _configuration;

    public MachineController(IConfiguration configuration)
    {
        _configuration = configuration;
    }

    [HttpGet]
    public async Task<IActionResult> GetMachines()
    {
        var machines = new List<Machine>();
        string connectionString = _configuration.GetConnectionString("InventoryConnection");

        using (SqlConnection connection = new SqlConnection(connectionString))
        {
            // Your specific SQL Query
            string sql = "SELECT TOP (1000) [id], [machine_name], [status] FROM [dbInventoryNew].[dbo].[tblMachine_Master]";

            using (SqlCommand command = new SqlCommand(sql, connection))
            {
                await connection.OpenAsync();
                using (SqlDataReader reader = await command.ExecuteReaderAsync())
                {
                    while (await reader.ReadAsync())
                    {
                        machines.Add(new Machine
                        {
                            Id = reader.GetInt32(0),
                            Machine_Name = reader.GetString(1),
                            Status = reader.GetString(2)
                        });
                    }
                }
            }
        }
        return Ok(machines);
    }
}