// The input `kind` is "resume" for one page, or "cv" for all projects.
#let data = json("resume.json")
#let is-cv = sys.inputs.kind == "cv"

#set document(title: data.name + if is-cv { " – CV" } else { " – Resume" }, author: data.name)
#set page(paper: "a4", margin: (x: 0.5in, top: 0.4in, bottom: 0.5in))
#set text(font: "TeX Gyre Termes", size: 11pt, lang: "en", overhang: false)
#set par(justify: true, leading: 0.52em, spacing: 0.72em)
#set list(indent: 0.6em, body-indent: 0.55em, spacing: 0.72em)
#show heading: set text(size: 12pt)
#show heading.where(level: 1): it => block(
  width: 100%,
  above: 14pt,
  below: 9pt,
  inset: (bottom: 5pt),
  stroke: (bottom: 0.55pt),
  it.body,
)
#show heading.where(level: 2): set block(above: 0.85em, below: 0.72em)

// Text in backticks is set as code.
#let rich(source) = source.split("`").enumerate().map(((index, part)) => {
  if calc.odd(index) { raw(part) } else { part }
}).join()

#let points(items) = list(..items.map(rich))
#let separator = h(1em) + "|" + h(1em)

#align(center, {
  text(size: 24pt, weight: "bold", data.name)
  parbreak()
  text(size: 12pt, data.location)
  parbreak()
  text(size: 10pt, (
    link("mailto:" + data.email, data.email),
    ..data.links.map(it => link(it.url, it.url.trim("https://", at: start))),
  ).join(separator))
})

= Education
#[
  #show heading: set text(size: 11pt)
  == #data.education.school #h(1fr) #data.education.date
]
#data.education.degree
#points(data.education.points)

= Work Experience
#for job in data.jobs [
  == #job.company #h(1fr) #job.start - #job.at("end", default: "Present")
  #job.role #h(1fr) #job.terms
  #points(job.points)
]

= Projects
#for project in data.projects.values().filter(project => is-cv or not project.resume.cvOnly) [
  == #project.resume.name #text(size: 10pt, weight: "regular")[(#link(project.githubUrl)[GitHub]#separator#link(project.liveUrl)[Website])] #h(1fr) #project.resume.date
  #project.resume.role
  #points(project.resume.points)
]

= Skills
#for group in ("Languages", "Tools", "Libraries/Frameworks") [
  #let skills = data.skills.filter(skill => skill.at("resume", default: none) == group)
  *#group:* #skills.map(skill => skill.at("resumeName", default: skill.name)).join(", ").

]
