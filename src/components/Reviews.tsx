const reviews = [
  {
    name: "Saurabh kumar ",
    role: "business",
    text: "Prince delivered a clean and professional website with great attention to detail."
  },
  {
    name: "Iskcon bhopal Byc",
    role: "Business Owner",
    text: "Very responsive and easy to work with. The website performs really well."
  },
  {
    name: "Ankit patel",
    role: "Founder of ",
    text: "Great communication and a modern final product."
  }
];

export default function Reviews() {
  return (
    <section className="section reviews-section">

      <div className="section-heading">
        <p>CLIENT FEEDBACK</p>

        <h2>
          What clients say
        </h2>
      </div>

      <div className="reviews-grid">

        {reviews.map((review) => (

          <div className="review-card" key={review.name + review.role}>

            <div className="stars">
              ★★★★★
            </div>

            <p>
              {review.text}
            </p>

            <h4>
              {review.name}
            </h4>

            <span>
              {review.role}
            </span>

          </div>

        ))}

      </div>

    </section>
  );
}