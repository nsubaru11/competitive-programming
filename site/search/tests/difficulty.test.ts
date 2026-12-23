import {expect, test} from "bun:test";
import {colorOf, heightInColor} from "../domain/difficulty";

test("難易度が 400 上がるごとに、次の色になる", () => {
	expect([0, 399, 400, 1234, 2000, 2800, 4000].map(difficulty => colorOf(difficulty).name)).toEqual(["灰", "灰", "茶", "水", "黄", "赤", "赤"]);
});

test("色の中での高さが分かる", () => {
	expect([0, 300, 400, 1500, 4000].map(heightInColor)).toEqual([0, 0.75, 0, 0.75, 1]);
});
