import { SIZE, div, h_flex, v_flex, mark, chip, iconButton, section, fact } from "./ui.js";
import { imageIcon, glyph } from "./icons.js";

import { SORT, FILTER, imageKey, visibleImages } from "../../core/domain/image-list.js";
const shortId = (image) => image.ID.replace(/^sha256:/, "").slice(0, 12);

export function imagesView(t, { images, query, selectedKey, hidden, busy, select, remove,
  sort = SORT.created, descending = true, filter = FILTER.all, setSort, setFilter }) {
  const visible = visibleImages(images, query, sort, descending, filter);
  const option = (label, active, handle) => div().id(label).px(6).py(3).rounded(SIZE.radius - 1)
    .text_size(11.5).text_color(active ? t.foreground : t.muted).bg(active ? t.selected : t.chrome)
    .cursor_pointer().hover((s) => s.bg(t.hover)).on_click((_e, cx) => handle(cx)).child(label);
  const selected = visible.find((image) => imageKey(image) === selectedKey) ?? visible[0];
  const list = v_flex().w(SIZE.listWidth).flex_none().min_h(0).bg(t.chrome).border_r(1).border_color(t.border)
    .child(div().px(10).py(6).text_size(11.5).font_semibold().text_color(t.muted).child(`Images · ${visible.length}`))
    .child(h_flex().px(5).gap(2).items_center().children(Object.values(SORT).map((key) =>
      option(key === sort ? `${key} ${descending ? "↓" : "↑"}` : key, key === sort,
        (cx) => setSort(key, key === sort ? !descending : key !== SORT.name, cx)))))
    .child(h_flex().px(5).py(4).gap(2).items_center().children(Object.values(FILTER).map((key) =>
      option(key, key === filter, (cx) => setFilter(key, cx)))))
    .child(div().id("image-list").flex_1().min_h(0).overflow_y_scrollbar().px(5)
      .child(v_flex().gap(2).children(visible.map((image) => {
        const key = imageKey(image);
        return h_flex().id(key).h(SIZE.row).px(6).gap(7).items_center().rounded(SIZE.radius - 1)
          .bg(image === selected ? t.selected : t.chrome).hover((s) => s.bg(t.hover)).cursor_pointer()
          .tooltip(`${image.Repository}:${image.Tag}`).on_click((_e, cx) => select(key, cx))
          .child(mark(imageIcon(image.Repository), SIZE.icon))
          .child(div().flex_1().min_w(0).truncate().text_size(12.5).font_medium().text_color(t.foreground).child(image.Repository))
          .child(div().max_w(90).truncate().text_size(10.5).text_color(t.dim).child(image.Tag))
          .child(div().text_size(10.5).text_color(t.muted).child(image.Size));
      }))));
  const detail = v_flex().flex_1().min_w(0).p(16).gap(13);
  if (selected) {
    detail.child(h_flex().gap(10).items_center()
      .child(mark(imageIcon(selected.Repository), 26))
      .child(div().min_w(0).truncate().text_size(15).font_semibold().text_color(t.foreground).child(selected.Repository))
      .child(chip(t, selected.Tag))
      .child(iconButton(t, { id: "remove-selected-image", icon: glyph("trash"), tooltip: "Remove image", danger: true,
        disabled: busy, onClick: (_e, cx) => remove(selected, cx) })))
      .child(section(t, "Image details", [
        fact(t, "Image ID", shortId(selected), { mono: true }),
        fact(t, "Size", selected.Size),
        fact(t, "Created", selected.CreatedAt || selected.CreatedSince || "—"),
      ]));
  } else {
    detail.child(div().text_size(12.5).text_color(t.muted).child(images.length ? "No matching images" : "No images"));
  }
  return h_flex().flex_1().min_h(0).when(!hidden, (el) => el.child(list)).child(detail);
}
