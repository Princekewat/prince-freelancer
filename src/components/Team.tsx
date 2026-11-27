import Image from "next/image";

const teamMembers = [
  {
    name: "Prince Kewat",
    position: "full stack Developer",
    photo: "/prince-photo.jpg",
    alt: "Portrait of Prince Kewat",
  },
  {
    name: "Pradeep Nayak",
    position: "full stack devlopment",
    photo:
      "/pradeep.jpg",
    alt: "Sample teammate portrait",
  },
  {
    name: "Rounk Pawar",
    position: "Your position",
    photo:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=900&q=85",
    alt: "Sample teammate portrait",
  },
];

export default function Team() {
  return (
    <section id="team" className="section team-section" aria-labelledby="team-heading">
      <div className="team-fish-scene" aria-hidden="true">
        {Array.from({ length: 12 }, (_, index) => (
          <svg
            key={index}
            className={`team-fish team-fish-${(index % 3) + 1}`}
            viewBox="0 0 110 70"
            focusable="false"
            style={{
              top: `${8 + ((index * 17) % 82)}%`,
              width: `${54 + (index % 4) * 14}px`,
              animationDuration: `${22 + (index % 4) * 4}s`,
              animationDelay: `${-index * 2.7}s`,
            }}
          >
            <path className="team-fish-tail" d="M75 35 103 12 98 35 103 58Z" />
            <path className="team-fish-body" d="M76 35C58 8 20 9 7 35c13 26 51 27 69 0Z" />
            <path className="team-fish-fin" d="m43 19 13-13 8 17m-20 27 13 13 8-17" />
            <circle className="team-fish-eye" cx="23" cy="31" r="3" />
          </svg>
        ))}
        {Array.from({ length: 10 }, (_, index) => (
          <span
            key={`bubble-${index}`}
            className="team-fish-bubble"
            style={{
              left: `${6 + ((index * 37) % 90)}%`,
              width: `${6 + (index % 3) * 3}px`,
              height: `${6 + (index % 3) * 3}px`,
              animationDuration: `${8 + (index % 5)}s`,
              animationDelay: `${-index * 1.1}s`,
            }}
          />
        ))}
      </div>
      <div className="section-heading">
        <p>MY TEAM</p>
        <h2 id="team-heading">The people behind the work</h2>
      </div>

      <div className="team-grid">
        {teamMembers.map((member, index) => (
          <article className="team-member" key={`${member.name}-${index}`}>
            <div className={`team-member-photo${index === 0 ? " team-member-photo-prince" : ""}`}>
              <Image
                src={member.photo}
                alt={member.alt}
                fill
                sizes="(max-width: 600px) 90vw, (max-width: 900px) 42vw, 26vw"
              />
            </div>
            <div className="team-member-info">
              <h3>{member.name}</h3>
              <p>{member.position}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
