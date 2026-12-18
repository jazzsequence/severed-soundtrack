import{n as e}from"./rolldown-runtime-ltQkTZr0.js";import{M as t}from"./iframe-DiTG5yIU.js";import{n,t as r}from"./story-frame-CCm3kmVr.js";function i({title:e,album:t,voice:n,sections:r}){let i=r.some(e=>e.notes?.some(Boolean));return(0,a.jsxs)(`article`,{className:`mx-auto space-y-10 ${i?`max-w-3xl`:`max-w-xl`}`,children:[(0,a.jsxs)(`header`,{className:`space-y-2`,children:[t&&(0,a.jsx)(`p`,{className:`font-kicker text-2xl text-accent`,children:t}),(0,a.jsx)(`h1`,{className:`text-metal font-display text-4xl font-extrabold uppercase leading-none tracking-[-0.04em] md:text-5xl`,children:e}),n&&(0,a.jsxs)(`p`,{className:`text-lg text-muted`,children:[(0,a.jsx)(`span`,{className:`mr-2 font-display text-xs uppercase tracking-[0.25em] text-accent-2`,children:`Voice`}),n]})]}),r.map((e,t)=>(0,a.jsxs)(`section`,{className:`space-y-3`,children:[e.label&&(0,a.jsx)(`h2`,{className:`font-display text-xs uppercase tracking-[0.25em] text-accent-2`,children:e.label}),e.notes?.some(Boolean)?(0,a.jsx)(`div`,{className:`text-lg leading-8`,children:e.lines.map((t,n)=>{let r=e.notes?.[n];return(0,a.jsxs)(`div`,{className:r?`md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,17rem)] md:items-baseline md:gap-x-8`:void 0,children:[(0,a.jsx)(`span`,{className:`block min-h-8 whitespace-pre-line`,children:t}),r&&(0,a.jsxs)(`span`,{className:`block pb-1 pl-4 text-sm leading-6 text-dim max-md:border-l max-md:border-line md:pl-0`,children:[(0,a.jsx)(`span`,{lang:`ja-Latn`,className:`italic`,children:r.romaji}),` · `,r.english]})]},n)})}):(0,a.jsx)(`p`,{className:`whitespace-pre-line text-lg leading-8`,children:e.lines.join(`
`)})]},`${t}-${e.label}`))]})}var a;function o(){return(o=e((()=>{a=t(),i.__docgenInfo={description:``,methods:[],displayName:`LyricsBlock`,props:{title:{required:!0,tsType:{name:`string`},description:``},album:{required:!1,tsType:{name:`string`},description:``},voice:{required:!1,tsType:{name:`string`},description:`Who sings it; shown under the title.`},sections:{required:!0,tsType:{name:`Array`,elements:[{name:`signature`,type:`object`,raw:`{ label: string; lines: string[]; notes?: (LineNote | undefined)[] }`,signature:{properties:[{key:`label`,value:{name:`string`,required:!0}},{key:`lines`,value:{name:`Array`,elements:[{name:`string`}],raw:`string[]`,required:!0}},{key:`notes`,value:{name:`Array`,elements:[{name:`unknown`}],raw:`(LineNote | undefined)[]`,required:!1}}]}}],raw:`LyricSection[]`},description:``}}}})))()}var s,c,l,u,d,f,p,m,h,g,_,v,y,b,x;function S(){return(S=e((()=>{r(),o(),s={title:`Components/LyricsBlock`,component:i},c={args:{title:`First Song`,album:`Debut Album`,sections:[{label:`Verse 1`,lines:[`Placeholder line one`,`Placeholder line two`]},{label:`Chorus`,lines:[`Placeholder chorus line one`,`Placeholder chorus line two`]}]}},l={title:`Green Carpet`,album:`Severed`,sections:[{label:`Chorus`,lines:[`Take the number`,`It hurts`,`(いたい)`,`Take the number`,`Stay up`,`(はなせない)`,`Let go`,`Go under`],notes:[void 0,void 0,{romaji:`itai`,english:`it hurts`},void 0,void 0,{romaji:`hanasenai`,english:`can't let go`},void 0,void 0]},{label:`Verse 3`,lines:[`Every one burns the hand`,`Every one holds him up`,`They don't say what they're made of`]},{label:`Verse 3`,lines:[`ぼくは いちばん はやいんだ`,`ぐるぐる はしって かわしてやる`,`やくそくだよ`],notes:[{romaji:`boku wa ichiban hayai n da`,english:`I'm the fastest`},{romaji:`guruguru hashitte kawashite yaru`,english:`I'll run in circles and dodge them`},{romaji:`yakusoku da yo`,english:`it's a promise`}]}]},u={args:l},d={tags:[`!dev`,`!autodocs`],args:l,parameters:{layout:`padded`}},f=(e,t)=>n(`Lyrics with translations`,`components-lyricsblock--translations-frame`,e,t),p=f(390,844),m=f(768,1024),h=f(1280,800),g={args:{...c.args,voice:`Gordon`}},_={tags:[`!dev`,`!autodocs`],args:{...c.args,title:`A Song Title Long Enough To Wrap On A Phone`,voice:`An Ensemble Of Several Characters`},parameters:{layout:`padded`}},v=(e,t)=>n(`Lyrics with a voice`,`components-lyricsblock--voice-frame`,e,t),y=v(390,560),b=v(1280,560),x=[`Default`,`WithTranslations`,`TranslationsFrame`,`TranslationsPhone`,`TranslationsTablet`,`TranslationsDesktop`,`WithVoice`,`VoiceFrame`,`VoicePhone`,`VoiceDesktop`],c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    title: "First Song",
    album: "Debut Album",
    sections: [{
      label: "Verse 1",
      lines: ["Placeholder line one", "Placeholder line two"]
    }, {
      label: "Chorus",
      lines: ["Placeholder chorus line one", "Placeholder chorus line two"]
    }]
  }
}`,...c.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: glossed
}`,...u.parameters?.docs?.source},description:{story:`A song with a few Japanese lines: the note sits in a quiet column beside the line (romaji in italics, then English).`,...u.parameters?.docs?.description}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  tags: ["!dev", "!autodocs"],
  args: glossed,
  parameters: {
    layout: "padded"
  }
}`,...d.parameters?.docs?.source},description:{story:`The plain lyrics page inside the sized frames below, which need a real viewport width for the media queries.`,...d.parameters?.docs?.description}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`translationsAt(390, 844)`,...p.parameters?.docs?.source}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`translationsAt(768, 1024)`,...m.parameters?.docs?.source}}},h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`translationsAt(1280, 800)`,...h.parameters?.docs?.source}}},g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  args: {
    ...Default.args,
    voice: "Gordon"
  }
}`,...g.parameters?.docs?.source}}},_.parameters={..._.parameters,docs:{..._.parameters?.docs,source:{originalSource:`{
  tags: ["!dev", "!autodocs"],
  args: {
    ...Default.args,
    title: "A Song Title Long Enough To Wrap On A Phone",
    voice: "An Ensemble Of Several Characters"
  },
  parameters: {
    layout: "padded"
  }
}`,..._.parameters?.docs?.source},description:{story:`The plain page inside the sized frames below.`,..._.parameters?.docs?.description}}},y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`voiceAt(390, 560)`,...y.parameters?.docs?.source}}},b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`voiceAt(1280, 560)`,...b.parameters?.docs?.source}}}})))()}S();export{c as Default,h as TranslationsDesktop,d as TranslationsFrame,p as TranslationsPhone,m as TranslationsTablet,b as VoiceDesktop,_ as VoiceFrame,y as VoicePhone,u as WithTranslations,g as WithVoice,x as __namedExportsOrder,s as default};