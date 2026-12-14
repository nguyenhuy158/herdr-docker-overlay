import { bytes } from "./stats.js";

export const SORT = { name: "Name", size: "Size", created: "Created" };
export const FILTER = { all: "All", tagged: "Tagged", untagged: "Untagged" };
export const imageKey = (image) => [image.Repository, image.Tag, image.ID].join("@");
const NO_TAG = "<none>";
const dockerDate = /^(\S+) (\S+) ([+-]\d{2})(\d{2})/;

function timestamp(image) {
  const match = dockerDate.exec(image.CreatedAt ?? "");
  const date = match ? `${match[1]}T${match[2]}${match[3]}:${match[4]}` : image.CreatedAt;
  return Date.parse(date) || 0;
}

export function visibleImages(images, query, sort, descending, filter) {
  const needle = query.trim().toLowerCase();
  const result = images.filter((image) => {
    const tagged = Boolean(image.Tag) && image.Tag !== NO_TAG;
    const text = `${image.Repository}:${image.Tag} ${image.ID}`.toLowerCase();
    return text.includes(needle) && (filter === FILTER.all || tagged === (filter === FILTER.tagged));
  });
  return result.sort((left, right) => {
    const nameOrder = imageKey(left).localeCompare(imageKey(right));
    let order = nameOrder;
    if (sort === SORT.created) order = timestamp(left) - timestamp(right);
    if (sort === SORT.size) order = (bytes(left.Size) ?? 0) - (bytes(right.Size) ?? 0);
    return (descending ? -order : order) || nameOrder;
  });
}
