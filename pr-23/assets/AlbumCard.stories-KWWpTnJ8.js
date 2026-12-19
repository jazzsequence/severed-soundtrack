import{n as e}from"./rolldown-runtime-ltQkTZr0.js";import{M as t}from"./iframe-Ce6HQGSS.js";import{n,t as r}from"./AppLink-CQD7a0Oz.js";import{n as i,t as a}from"./story-frame-MhIRhK6X.js";import{n as o,t as s}from"./asset-C1HDwpxJ.js";function c({title:e,year:t,cover:n,trackCount:i=0,featured:a,href:o=`#`,headingLevel:c=`h3`}){return(0,l.jsxs)(r,{href:o,className:`group block overflow-hidden rounded-card border border-line bg-surface transition hover:border-accent hover:shadow-glow-accent`,children:[(0,l.jsxs)(`div`,{className:`relative aspect-square overflow-hidden`,children:[(0,l.jsx)(`img`,{src:s(n),alt:`${e} cover art`,width:640,height:640,loading:`lazy`,decoding:`async`,className:`size-full object-cover transition duration-500 group-hover:scale-105`}),a&&(0,l.jsx)(`span`,{className:`absolute left-3 top-3 bg-accent px-2 py-1 font-display text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-void`,children:`Latest`})]}),(0,l.jsxs)(`div`,{className:`space-y-1 p-4`,children:[(0,l.jsx)(c,{className:`font-display text-lg font-semibold uppercase tracking-wide`,children:e}),(0,l.jsxs)(`p`,{className:`text-sm text-muted`,children:[t??`Unreleased`,i>0&&` · ${i} ${i===1?`track`:`tracks`}`]})]})]})}var l;function u(){return(u=e((()=>{l=t(),o(),n(),c.__docgenInfo={description:``,methods:[],displayName:`AlbumCard`,props:{title:{required:!0,tsType:{name:`string`},description:``},year:{required:!1,tsType:{name:`number`},description:`Omit for unreleased material.`},cover:{required:!0,tsType:{name:`string`},description:``},trackCount:{required:!1,tsType:{name:`number`},description:`Omit (or pass 0) to show the year alone, for a release whose tracklist is still growing.`,defaultValue:{value:`0`,computed:!1}},featured:{required:!1,tsType:{name:`boolean`},description:``},href:{required:!1,tsType:{name:`string`},description:``,defaultValue:{value:`"#"`,computed:!1}},headingLevel:{required:!1,tsType:{name:`union`,raw:`"h2" | "h3"`,elements:[{name:`literal`,value:`"h2"`},{name:`literal`,value:`"h3"`}]},description:`Heading level for the title; use "h2" when the card sits directly under the page h1.`,defaultValue:{value:`"h3"`,computed:!1}}}}})))()}var d,f,p,m,h,g,_,v,y,b,x,S;function C(){return(C=e((()=>{d=t(),a(),u(),f={title:`Components/AlbumCard`,component:c,args:{title:`Debut Album`,year:2026,cover:`images/placeholder-cover.png`},decorators:[(e,{parameters:t})=>t.fullWidth?(0,d.jsx)(e,{}):(0,d.jsx)(`div`,{className:`w-72`,children:(0,d.jsx)(e,{})})]},p={args:{featured:!0,trackCount:3}},m={args:{title:`First EP`,cover:`images/placeholder-cover.png`,trackCount:2}},h={args:{title:`A Single`,trackCount:1}},g={args:{featured:!0}},_={args:{title:`Unreleased`,year:void 0}},v={tags:[`!dev`,`!autodocs`],parameters:{layout:`fullscreen`,fullWidth:!0},decorators:[e=>(0,d.jsx)(`div`,{className:`mx-auto w-full max-w-6xl px-6 py-6`,children:(0,d.jsx)(e,{})})],render:()=>(0,d.jsxs)(`div`,{className:`grid gap-6 sm:grid-cols-2 md:grid-cols-3`,children:[(0,d.jsx)(c,{title:`Debut Album`,year:2026,cover:`images/placeholder-cover.png`,featured:!0,headingLevel:`h2`,href:`#debut`}),(0,d.jsx)(c,{title:`First EP`,year:2025,cover:`images/placeholder-cover.png`,headingLevel:`h2`,href:`#first-ep`}),(0,d.jsx)(c,{title:`Unreleased`,cover:`images/placeholder-cover.png`,headingLevel:`h2`,href:`#unreleased`})]})},y=(e,t)=>{let n=i(`Album cards with no track count`,`components-albumcard--no-track-count-grid-frame`,e,t);return{...n,parameters:{...n.parameters,fullWidth:!0}}},b=y(390,1400),x=y(1280,500),S=[`Featured`,`Standard`,`SingleTrack`,`NoTrackCount`,`NoTrackCountUnreleased`,`NoTrackCountGridFrame`,`NoTrackCountPhone`,`NoTrackCountDesktop`],p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  args: {
    featured: true,
    trackCount: 3
  }
}`,...p.parameters?.docs?.source}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  args: {
    title: "First EP",
    cover: "images/placeholder-cover.png",
    trackCount: 2
  }
}`,...m.parameters?.docs?.source}}},h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  args: {
    title: "A Single",
    trackCount: 1
  }
}`,...h.parameters?.docs?.source}}},g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  args: {
    featured: true
  }
}`,...g.parameters?.docs?.source}}},_.parameters={..._.parameters,docs:{..._.parameters?.docs,source:{originalSource:`{
  args: {
    title: "Unreleased",
    year: undefined
  }
}`,..._.parameters?.docs?.source}}},v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  tags: ["!dev", "!autodocs"],
  parameters: {
    layout: "fullscreen",
    fullWidth: true
  },
  decorators: [Story => <div className="mx-auto w-full max-w-6xl px-6 py-6"><Story /></div>],
  render: () => <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3">
      <AlbumCard title="Debut Album" year={2026} cover="images/placeholder-cover.png" featured headingLevel="h2" href="#debut" />
      <AlbumCard title="First EP" year={2025} cover="images/placeholder-cover.png" headingLevel="h2" href="#first-ep" />
      <AlbumCard title="Unreleased" cover="images/placeholder-cover.png" headingLevel="h2" href="#unreleased" />
    </div>
}`,...v.parameters?.docs?.source},description:{story:`Cards with no count in the albums grid (same columns and gutter as the site's albums page), inside the sized frames below.`,...v.parameters?.docs?.description}}},b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`gridAt(390, 1400)`,...b.parameters?.docs?.source}}},x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`gridAt(1280, 500)`,...x.parameters?.docs?.source}}}})))()}C();export{p as Featured,g as NoTrackCount,x as NoTrackCountDesktop,v as NoTrackCountGridFrame,b as NoTrackCountPhone,_ as NoTrackCountUnreleased,h as SingleTrack,m as Standard,S as __namedExportsOrder,f as default};