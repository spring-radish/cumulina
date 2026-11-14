export function splitOverview(slideElement) {
  const footer = slideElement.querySelector("footer");
  const ul = slideElement.querySelector("ul");

  const floor = footer.getBoundingClientRect().top;
  // console.log(floor, ul.getBoundingClientRect().bottom);

  if (ul.getBoundingClientRect().bottom < floor) return null;

  while (ul.getBoundingClientRect().bottom >= floor) {
    const children = ul.children;
    // console.log("removing", children.item(children.length - 1));
    children.item(children.length - 1).remove();
  }

  return ul.children.length;
}
