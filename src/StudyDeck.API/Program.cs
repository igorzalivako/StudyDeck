using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using StudyDeck.Application.Interfaces;
using StudyDeck.Application.Services;
using StudyDeck.Domain.Interfaces;
using StudyDeck.Domain.Services;
using StudyDeck.Infrastructure.Data;
using StudyDeck.Infrastructure.Identity;
using StudyDeck.Infrastructure.Repositories;
using System.Text;

namespace StudyDeck.API
{
    public class Program
    {
        public static void Main(string[] args)
        {
            var builder = WebApplication.CreateBuilder(args);

            // Add services to the container.

            builder.Services.AddControllers();

            // Add db context and repositories
            var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");
            builder.Services.AddDbContext<AppDbContext>(options =>
            {
                options.UseMySql(connectionString, new MySqlServerVersion(new Version(8, 0, 42)));
            });
            builder.Services.AddScoped(typeof(IRepository<>), typeof(EfRepository<>));
            builder.Services.AddScoped<ICardRepository, CardRepository>();
            builder.Services.AddScoped<IUserRepository, UserRepository>();
            builder.Services.AddScoped<IDeckRepository, DeckRepository>();
            builder.Services.AddScoped<IDeckShareRepository, DeckShareRepository>();
            builder.Services.AddScoped<IReviewRepository, ReviewRepository>();

            // Add authentication
            IConfigurationSection jwt = builder.Configuration.GetSection("Jwt");
            string key = jwt.GetSection("Key").Value ?? throw new Exception();
            var byteKey = Encoding.UTF8.GetBytes(key);
            builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
                .AddJwtBearer(options =>
                {
                    options.TokenValidationParameters = new TokenValidationParameters
                    {
                        ValidateIssuer = true,
                        ValidIssuer = jwt.GetSection("Issuer").Value,
                        ValidateAudience = true,
                        ValidAudience = jwt.GetSection("Audience").Value,
                        ValidateIssuerSigningKey = true,
                        IssuerSigningKey = new SymmetricSecurityKey(byteKey),
                        ValidateLifetime = true,
                        ClockSkew = TimeSpan.FromSeconds(30)
                    };
                });
            builder.Services.Configure<JwtOptions>(jwt);
            builder.Services.AddScoped<IAuthService, AuthService>();
            builder.Services.AddScoped<IPasswordHasher, PasswordHasher>();

            // Add authorization
            builder.Services.AddAuthorization();

            builder.Services.AddScoped<ITokenService, TokenService>();
            
            // Add main services
            builder.Services.AddScoped<IDeckService, DeckService>();
            builder.Services.AddScoped<ICardService, CardService>();
            builder.Services.AddScoped<IShareService, ShareService>();
            builder.Services.AddScoped<IStudyService, StudyService>();
            builder.Services.AddScoped<IPermissionCheckService, PermissionCheckService>();
            builder.Services.AddScoped<ISpacedRepetitionAlgorithm, Sm2Algorithm>();

            // cors
            builder.Services.AddCors(options => options
                .AddPolicy("AllowFrontendRequests", builder => builder
                .WithOrigins("http://localhost:5173")
                .AllowAnyHeader()
                .AllowAnyMethod()
                .AllowCredentials())
            );

            var app = builder.Build();

            app.UseCors("AllowFrontendRequests");

            app.UseHttpsRedirection();

            app.UseAuthorization();


            app.MapControllers();

            app.Run();
        }
    }
}
