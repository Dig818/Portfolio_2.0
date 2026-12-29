import { test } from "node:test";
import assert from "node:assert/strict";
import { blank, schema, newBlock, visibleDraft, mediaFiles, publishError, projectCard } from "../app/projects/model.ts";

const asset = () => crypto.randomUUID() + ".webp";
const base = { ...blank(), slug:"example", title:"Example" };

test("drafts may be incomplete but publishing requires a visible story", () => {
  assert.ok(schema.safeParse(base).success);
  assert.ok(publishError(base));
  const doc = { ...base, teaser:"Teaser", summary:"Summary", year:"2026", discipline:"Design" };
  assert.ok(publishError(doc));
  const cover = asset();
  const blocks = [
    {...newBlock("text"), heading:"Heading", body:"Body"},
    {...newBlock("image"), file:asset(), alt:"Private alt", visible:false},
    {...newBlock("gallery"), items:[{file:cover,alt:"Image",caption:""}]},
    {...newBlock("palette"), items:[{name:"Paper",color:"#abcdef"}]},
    {...newBlock("video"), file:crypto.randomUUID()+".mp4", description:"Animation", speech:true, captions:crypto.randomUUID()+".vtt"},
    {...newBlock("links"), items:[{label:"Demo",url:"https://example.com"}]},
  ];
  const draft = schema.parse({...doc,cover,alt:"Cover",blocks});
  const live = visibleDraft(draft);
  assert.deepEqual(live.blocks.map(b=>b.type),["text","gallery","palette","video","links"]);
  assert.equal(draft.blocks.length,6);
  assert.deepEqual(mediaFiles(live),[cover,blocks[4].file,blocks[4].captions]);
  assert.equal(publishError(live),undefined);
  assert.ok(publishError({...live,alt:""}));
  assert.ok(publishError({...live,blocks:[{...blocks[4],captions:""}]}));
  assert.equal(projectCard(live,0).image,"/project-media/"+cover);
  assert.equal(projectCard(draft,0,true).image,"/admin/media/"+cover);
});

test("reject invalid URLs, years, file paths, block identities and palette values", () => {
  const text = newBlock("text");
  for (const invalid of [
    {title:" "},{slug:"../admin"},{year:"20266"},{cover:"../test.webp"},
    {blocks:[text,text]},{blocks:[{...text,type:"embed"}]},
    {blocks:[{...newBlock("links"),items:[{label:"Demo",url:"javascript:void(0)"}]}]},
    {blocks:[{...newBlock("palette"),items:[{name:"Invalid",color:"red"}]}]},
  ]) assert.equal(schema.safeParse({...base,...invalid}).success,false);
});
