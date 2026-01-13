using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace StudyDeck.Domain.Entities
{
    public class User
    {
        public enum Role
        {
            User,
            Admin
        }

        public Guid Id { get; private set; } = Guid.NewGuid();

        public string Email { get; set; }

        public string DisplayName { get; set; }

        public string PasswordHash { get; set; }

        //public DateTime CreatedAt { get; private set; } = DateTime.UtcNow;

        public List<Role> Roles { get; set; }

        public int TokenVersion { get; set; } = 1;

        // Navigation
        public ICollection<Deck> Decks { get; private set; } = new List<Deck>();

        public ICollection<Review> Reviews { get; private set; } = new List<Review>();

        public User(Guid id, string email, string displayName, List<Role> roles)
        {
            Id = id;
            Email = email;
            DisplayName = displayName;
            Roles = roles;
        }

        public User(string email, string displayName, List<Role> roles)
        {
            Email = email;
            DisplayName = displayName;
            Roles = roles;
        }

        public void UpdateDisplayName(string name)
        {
            if (string.IsNullOrWhiteSpace(name)) throw new ArgumentException("DisplayName required");
            DisplayName = name;
        }

        public void AddRole(Role role)
        {
            if (!Roles.Contains(role))
            {
                Roles.Add(role);
            }
        }

        public void RemoveRole(Role role)
        {
            Roles.Remove(role);
        }
    }
}
