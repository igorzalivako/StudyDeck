using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace StudyDeck.Domain.Entities
{
    public class NextReviewInfo
    {
        public DateTime NextReviewAt { get; set; }

        public int IntervalDays { get; set; }

        public int Repetitions { get; set; }

        public double EaseFactor { get; set; }
    }

}
