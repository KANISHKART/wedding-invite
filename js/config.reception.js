/* Reception-only invite settings (Sunday, 21 February 2027 — Tiruppur).
   Loaded after js/config.js on reception.html so shared settings (heroCue, invite, music, etc.) stay in one place. */
(function () {
  var W = (window.Wedding = window.Wedding || {});
  var base = W.config || {};

  base.date = {
    weekday: "Sunday",
    day: "21",
    month: "FEB",
    year: "2027",
    target: "2027-02-21T18:00:00+05:30",
    threshold: 0.25,
    petals: 24
  };

  base.events = {
    title: "Schedule of Events",
    days: [
      {
        label: "Reception",
        date: "Sunday, 21st February 2027",
        events: [
          {
            time: "6:00",
            ampm: "PM",
            name: "Reception",
            label: "6 PM Onwards",
            tagline: "An evening of warmth and celebration",
            venue: "Chandra Mahal, Tiruppur",
            map: "https://maps.app.goo.gl/mdwSxqvQh1UBJkZ98",
            icon: "mandap"
          }
        ]
      }
    ]
  };

  base.venue = {
    name: "Chandra Mahal",
    address: "No. 15, Velampalayam, Tiruppur",
    directions: "https://maps.app.goo.gl/mdwSxqvQh1UBJkZ98"
  };

  base.end = {
    kicker: "With Love & Blessings",
    blessing: "Your presence and blessings will make our celebration complete.",
    date: "Sunday \u00b7 21 February 2027",
    place: "Tiruppur, Tamil Nadu",
    hashtag: "#KanishkarWedsMadhu",
    together: "Together with our families"
  };
})();
