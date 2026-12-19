import{n as e}from"./rolldown-runtime-ltQkTZr0.js";import{M as t}from"./iframe-D27lPflz.js";import{n,t as r}from"./story-frame-D8m7OG0O.js";function i({title:e,album:t,voice:n,notes:r,sections:i}){let o=i.some(e=>e.notes?.some(Boolean)),s=n||t;return(0,a.jsxs)(`article`,{className:`mx-auto space-y-10 ${o?`max-w-3xl`:`max-w-xl`}`,children:[(0,a.jsxs)(`header`,{className:`space-y-2`,children:[s&&(0,a.jsx)(`p`,{className:`font-kicker text-2xl text-accent`,children:s}),(0,a.jsx)(`h1`,{className:`text-metal font-display text-4xl font-extrabold uppercase leading-none tracking-[-0.04em] md:text-5xl`,children:e}),r?(0,a.jsx)(`div`,{className:`mt-4 max-w-prose space-y-3 border-l-2 border-accent pl-4 text-base leading-7 text-muted [&_a]:text-accent-3 [&_a]:underline [&_a]:underline-offset-4 [&_li+li]:mt-1 [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5`,children:r}):null]}),i.map((e,t)=>(0,a.jsxs)(`section`,{className:`space-y-3`,children:[e.label&&(0,a.jsx)(`h2`,{className:`font-display text-xs uppercase tracking-[0.25em] text-accent-2`,children:e.label}),e.notes?.some(Boolean)?(0,a.jsx)(`div`,{className:`text-lg leading-8`,children:e.lines.map((t,n)=>{let r=e.notes?.[n];return(0,a.jsxs)(`div`,{className:r?`md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,17rem)] md:items-baseline md:gap-x-8`:void 0,children:[(0,a.jsx)(`span`,{className:`block min-h-8 whitespace-pre-line`,children:t}),r&&(0,a.jsxs)(`span`,{className:`block pb-1 pl-4 text-sm leading-6 text-dim max-md:border-l max-md:border-line md:pl-0`,children:[(0,a.jsx)(`span`,{lang:`ja-Latn`,className:`italic`,children:r.romaji}),` · `,r.english]})]},n)})}):(0,a.jsx)(`p`,{className:`whitespace-pre-line text-lg leading-8`,children:e.lines.join(`
`)})]},`${t}-${e.label}`))]})}var a;function o(){return(o=e((()=>{a=t(),i.__docgenInfo={description:``,methods:[],displayName:`LyricsBlock`,props:{title:{required:!0,tsType:{name:`string`},description:``},album:{required:!1,tsType:{name:`string`},description:"The album, shown above the title only when the song has no `voice`."},voice:{required:!1,tsType:{name:`string`},description:`Who sings it. It is the line above the title, in place of the album.`},notes:{required:!1,tsType:{name:`ReactNode`},description:`Quiet prose under the title and above the lyrics (the editable "moment in the game" text). Any children:
paragraphs, links, lists, or rich text a parent has already rendered.`},sections:{required:!0,tsType:{name:`Array`,elements:[{name:`signature`,type:`object`,raw:`{ label: string; lines: string[]; notes?: (LineNote | undefined)[] }`,signature:{properties:[{key:`label`,value:{name:`string`,required:!0}},{key:`lines`,value:{name:`Array`,elements:[{name:`string`}],raw:`string[]`,required:!0}},{key:`notes`,value:{name:`Array`,elements:[{name:`unknown`}],raw:`(LineNote | undefined)[]`,required:!1}}]}}],raw:`LyricSection[]`},description:``}}}})))()}var s,c,l,u,d,f,p,m,h,g,_,v,y,b,x,S,C,w,T,E,D,O,k,A,j,M,N,P;function F(){return(F=e((()=>{s=t(),r(),o(),c={title:`Components/LyricsBlock`,component:i},l={args:{title:`First Song`,album:`Debut Album`,sections:[{label:`Verse 1`,lines:[`Placeholder line one`,`Placeholder line two`]},{label:`Chorus`,lines:[`Placeholder chorus line one`,`Placeholder chorus line two`]}]}},u={title:`Green Carpet`,album:`Severed`,sections:[{label:`Chorus`,lines:[`Take the number`,`It hurts`,`(いたい)`,`Take the number`,`Stay up`,`(はなせない)`,`Let go`,`Go under`],notes:[void 0,void 0,{romaji:`itai`,english:`it hurts`},void 0,void 0,{romaji:`hanasenai`,english:`can't let go`},void 0,void 0]},{label:`Verse 3`,lines:[`Every one burns the hand`,`Every one holds him up`,`They don't say what they're made of`]},{label:`Verse 3`,lines:[`ぼくは いちばん はやいんだ`,`ぐるぐる はしって かわしてやる`,`やくそくだよ`],notes:[{romaji:`boku wa ichiban hayai n da`,english:`I'm the fastest`},{romaji:`guruguru hashitte kawashite yaru`,english:`I'll run in circles and dodge them`},{romaji:`yakusoku da yo`,english:`it's a promise`}]}]},d={args:u},f={tags:[`!dev`,`!autodocs`],args:u,parameters:{layout:`padded`}},p=(e,t)=>n(`Lyrics with translations`,`components-lyricsblock--translations-frame`,e,t),m=p(390,844),h=p(768,1024),g=p(1280,800),_={args:{...l.args,voice:`Gordon`}},v=(0,s.jsx)(`p`,{children:`Sung in the car park, before anyone knew what was in the boot.`}),y=(0,s.jsxs)(s.Fragment,{children:[(0,s.jsx)(`p`,{children:`The party reaches the service entrance at night. The lights are on a timer and the door is propped open with a folded flyer, which is the first sign someone has been here before them.`}),(0,s.jsxs)(`p`,{children:[`Play it as they cross the loading bay. The `,(0,s.jsx)(`a`,{href:`https://example.org/map`,children:`map of the lower floors`}),` is on the table if anyone asks where the stairs go.`]})]}),b={args:{...l.args,notes:v}},x={args:{...l.args,voice:`Gordon`,notes:y}},S={args:{...l.args,voice:`Gordon`,notes:(0,s.jsxs)(s.Fragment,{children:[(0,s.jsxs)(`p`,{children:[`Cue it when the lift stops. `,(0,s.jsx)(`em`,{children:`Nobody`}),` is meant to know the `,(0,s.jsx)(`strong`,{children:`second`}),` floor exists.`]}),(0,s.jsxs)(`ul`,{children:[(0,s.jsx)(`li`,{children:`Roll for Awareness before the chorus.`}),(0,s.jsxs)(`li`,{children:[`The `,(0,s.jsx)(`a`,{href:`https://example.org/handout`,children:`handout`}),` goes on the table at the bridge.`]})]})]})}},C={args:{...u,voice:`Gordon`,notes:y}},w={tags:[`!dev`,`!autodocs`],args:{...l.args,title:`A Song Title Long Enough To Wrap On A Phone`,voice:`An Ensemble Of Several Characters Singing Together`,notes:y},parameters:{layout:`padded`}},T=(e,t)=>n(`Lyrics header`,`components-lyricsblock--header-frame`,e,t),E=T(390,844),D=T(768,700),O=T(1280,700),k={tags:[`!dev`,`!autodocs`],args:{...u,voice:`An Ensemble Of Several Characters Singing Together`,notes:y},parameters:{layout:`padded`}},A=(e,t)=>n(`Glossed lyrics with a voice and notes`,`components-lyricsblock--glossed-header-frame`,e,t),j=A(390,844),M=A(768,1024),N=A(1280,800),P=[`Default`,`WithTranslations`,`TranslationsFrame`,`TranslationsPhone`,`TranslationsTablet`,`TranslationsDesktop`,`WithVoice`,`WithNotes`,`WithVoiceAndNotes`,`NotesWithRichText`,`WithTranslationsVoiceAndNotes`,`HeaderFrame`,`HeaderPhone`,`HeaderTablet`,`HeaderDesktop`,`GlossedHeaderFrame`,`GlossedHeaderPhone`,`GlossedHeaderTablet`,`GlossedHeaderDesktop`],l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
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
}`,...l.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: glossed
}`,...d.parameters?.docs?.source},description:{story:`A song with a few Japanese lines: the note sits in a quiet column beside the line (romaji in italics, then English).`,...d.parameters?.docs?.description}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  tags: ["!dev", "!autodocs"],
  args: glossed,
  parameters: {
    layout: "padded"
  }
}`,...f.parameters?.docs?.source},description:{story:`The plain lyrics page inside the sized frames below, which need a real viewport width for the media queries.`,...f.parameters?.docs?.description}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`translationsAt(390, 844)`,...m.parameters?.docs?.source}}},h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`translationsAt(768, 1024)`,...h.parameters?.docs?.source}}},g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`translationsAt(1280, 800)`,...g.parameters?.docs?.source}}},_.parameters={..._.parameters,docs:{..._.parameters?.docs,source:{originalSource:`{
  args: {
    ...Default.args,
    voice: "Gordon"
  }
}`,..._.parameters?.docs?.source},description:{story:`The voice is the line above the title, in the kicker style the album had; the album is not shown when there is a voice.`,..._.parameters?.docs?.description}}},b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{
  args: {
    ...Default.args,
    notes: shortNotes
  }
}`,...b.parameters?.docs?.source},description:{story:`Notes sit under the title in quiet prose with a rule in the accent. With no voice the album is still the line above the title.`,...b.parameters?.docs?.description}}},x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{
  args: {
    ...Default.args,
    voice: "Gordon",
    notes: longNotes
  }
}`,...x.parameters?.docs?.source}}},S.parameters={...S.parameters,docs:{...S.parameters?.docs,source:{originalSource:`{
  args: {
    ...Default.args,
    voice: "Gordon",
    notes: <>
        <p>
          Cue it when the lift stops. <em>Nobody</em> is meant to know the <strong>second</strong> floor exists.
        </p>
        <ul>
          <li>Roll for Awareness before the chorus.</li>
          <li>
            The <a href="https://example.org/handout">handout</a> goes on the table at the bridge.
          </li>
        </ul>
      </>
  }
}`,...S.parameters?.docs?.source},description:{story:`What a parent that renders rich text hands in: a list, emphasis and a link, not only paragraphs.`,...S.parameters?.docs?.description}}},C.parameters={...C.parameters,docs:{...C.parameters?.docs,source:{originalSource:`{
  args: {
    ...glossed,
    voice: "Gordon",
    notes: longNotes
  }
}`,...C.parameters?.docs?.source}}},w.parameters={...w.parameters,docs:{...w.parameters?.docs,source:{originalSource:`{
  tags: ["!dev", "!autodocs"],
  args: {
    ...Default.args,
    title: "A Song Title Long Enough To Wrap On A Phone",
    voice: "An Ensemble Of Several Characters Singing Together",
    notes: longNotes
  },
  parameters: {
    layout: "padded"
  }
}`,...w.parameters?.docs?.source},description:{story:`The plain page inside the sized frames below, with the longest header the page has to carry.`,...w.parameters?.docs?.description}}},E.parameters={...E.parameters,docs:{...E.parameters?.docs,source:{originalSource:`headerAt(390, 844)`,...E.parameters?.docs?.source}}},D.parameters={...D.parameters,docs:{...D.parameters?.docs,source:{originalSource:`headerAt(768, 700)`,...D.parameters?.docs?.source}}},O.parameters={...O.parameters,docs:{...O.parameters?.docs,source:{originalSource:`headerAt(1280, 700)`,...O.parameters?.docs?.source}}},k.parameters={...k.parameters,docs:{...k.parameters?.docs,source:{originalSource:`{
  tags: ["!dev", "!autodocs"],
  args: {
    ...glossed,
    voice: "An Ensemble Of Several Characters Singing Together",
    notes: longNotes
  },
  parameters: {
    layout: "padded"
  }
}`,...k.parameters?.docs?.source},description:{story:`A glossed song with a voice and notes: the widest page, so the notes must stay at a reading measure.`,...k.parameters?.docs?.description}}},j.parameters={...j.parameters,docs:{...j.parameters?.docs,source:{originalSource:`glossedHeaderAt(390, 844)`,...j.parameters?.docs?.source}}},M.parameters={...M.parameters,docs:{...M.parameters?.docs,source:{originalSource:`glossedHeaderAt(768, 1024)`,...M.parameters?.docs?.source}}},N.parameters={...N.parameters,docs:{...N.parameters?.docs,source:{originalSource:`glossedHeaderAt(1280, 800)`,...N.parameters?.docs?.source}}}})))()}F();export{l as Default,N as GlossedHeaderDesktop,k as GlossedHeaderFrame,j as GlossedHeaderPhone,M as GlossedHeaderTablet,O as HeaderDesktop,w as HeaderFrame,E as HeaderPhone,D as HeaderTablet,S as NotesWithRichText,g as TranslationsDesktop,f as TranslationsFrame,m as TranslationsPhone,h as TranslationsTablet,b as WithNotes,d as WithTranslations,C as WithTranslationsVoiceAndNotes,_ as WithVoice,x as WithVoiceAndNotes,P as __namedExportsOrder,c as default};