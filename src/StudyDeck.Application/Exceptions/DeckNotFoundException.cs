using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace StudyDeck.Application.Exceptions
{
    public class DeckNotFoundException : Exception
    {
        public DeckNotFoundException(string? message) : base(message)
        {
        }
    }
}
