/* Global site settings. Plain scripts (no ES modules) so the site runs by double-clicking index.html. */
window.Wedding = window.Wedding || {};
window.Wedding.config = {
  heroCue: {
    enabled: true,
    label: "Scroll to explore",
    delay: 2700,
    nudgeAfter: 5000,
    hideAfter: 30
  },
  intro: true,
  // Text of Section 2 (Detail invite)
  invite: {
    mantra: "॥ ஸ்ரீ வெங்கடாசலபதி துணை ॥",
    groom: "T. KANISHKAR",
    bride: "K.M. Madhu Varshinee",
    groomFather: "P. Thirunavukkarasu",
    groomMother: "T. Vasanatha Kokilam",
    brideFather: "K. Manohar",
    brideMother: "M. Meena"
  },
  // Section 3 (Save the date + countdown) — Main wedding day: 18 Feb 2027, 8:05 AM
  date: {
    weekday: "Thursday",
    day: "18",
    month: "FEB",
    year: "2027",
    target: "2027-02-18T08:05:00+05:30",
    threshold: 0.25,
    petals: 24
  },
  // Section 4 (Events)
  events: {
    title: "Schedule of Events",
    days: [
      {
        label: "Day 1",
        labelImage: "assets/events/script-day1.png",
        date: "Wednesday, 17th February 2027",
        events: [
          {
            time: "6:00",
            ampm: "PM",
            name: "Reception",
            label: "6 PM Onwards",
            tagline: "An evening of warmth and celebration",
            venue: "Madhavi Pannerselvam A/C Mahal",
            map: "https://www.google.com/maps/search/?api=1&query=Madhavi+Pannerselvam+A%2FC+Mahal+Thandarampattu+Road+Tiruvannamalai",
            icon: "sangeet"
          }
        ]
      },
      {
        label: "Day 2",
        labelImage: "assets/events/script-day2.png",
        date: "Thursday, 18th February 2027",
        events: [
          {
            time: "8:05",
            ampm: "AM",
            name: "Wedding",
            label: "8:05 – 9:05 AM",
            tagline: "The auspicious Muhurtham",
            venue: "Madhavi Pannerselvam A/C Mahal",
            map: "https://www.google.com/maps/search/?api=1&query=Madhavi+Pannerselvam+A%2FC+Mahal+Thandarampattu+Road+Tiruvannamalai",
            icon: "muhurtham"
          }
        ]
      },
      {
        label: "Day 3",
        date: "Sunday, 21st February 2027",
        events: [
          {
            time: "6:00",
            ampm: "PM",
            name: "Reception",
            label: "Tiruppur",
            tagline: "Chandra Mahal, No. 15, Velampalayam",
            venue: "Chandra Mahal, Tiruppur",
            map: "https://www.google.com/maps/search/?api=1&query=Chandra+Mahal+No+15+Velampalayam+Tiruppur",
            icon: "mandap"
          }
        ]
      }
    ]
  },
  // Section 6 (Venue)
  venue: {
    name: "Madhavi Pannerselvam A/C Mahal",
    address: "Thandarampattu Road, Tiruvannamalai",
    directions: "https://www.google.com/maps/search/?api=1&query=Madhavi+Pannerselvam+A%2FC+Mahal+Thandarampattu+Road+Tiruvannamalai"
  },
  // Section 7 (End / short invite)
  end: {
    kicker: "With Love & Blessings",
    blessing: "Your presence and blessings will make our celebration complete.",
    date: "Thursday \u00b7 18 February 2027",
    place: "Tiruvannamalai, Tamil Nadu",
    hashtag: "#KanishkarWedsMadhu",
    together: "Together with our families"
  },
  music: {
    introSrc: "assets/audio/lord-perumal-intro.mp3",
    src: "assets/audio/music.mp3",
    volume: 0.72,
    loop: true
  }
};
