import{n as e}from"./rolldown-runtime-ltQkTZr0.js";import{M as t}from"./iframe-BxUv67Y6.js";import{n,t as r}from"./AppLink-DzRqdENj.js";import{n as i,t as a}from"./story-frame-DRV0Fep2.js";function o({number:e,title:t,voice:n,duration:i,hasAudio:a=!0,lyricsHref:o,current:c,playing:l,onPlay:u,onQueue:d,justQueued:f,downloadHref:p,unavailableLabel:m=`Audio unavailable`}){return(0,s.jsxs)(`li`,{className:`grid grid-cols-[2rem_1fr] items-center gap-x-4 gap-y-2 border-b border-line px-2 py-3 md:grid-cols-[2rem_1fr_auto] ${c?`bg-raised`:``}`,children:[(0,s.jsx)(`span`,{className:`font-display text-sm tabular-nums ${c?`text-accent`:`text-muted`}`,children:String(e).padStart(2,`0`)}),(0,s.jsxs)(`div`,{className:`min-w-0`,children:[(0,s.jsx)(`p`,{className:`truncate font-medium ${a?``:`text-muted`}`,children:t}),n&&(0,s.jsx)(`p`,{className:`truncate text-sm text-muted`,children:n}),!a&&(0,s.jsx)(`p`,{className:`text-xs uppercase tracking-widest text-dim`,children:m})]}),(0,s.jsxs)(`div`,{className:`col-start-2 flex items-center gap-4 text-sm empty:hidden md:col-start-auto`,children:[o&&(0,s.jsx)(r,{href:o,className:`text-accent-2 underline-offset-4 hover:underline`,children:`Lyrics`}),a&&(0,s.jsxs)(s.Fragment,{children:[(0,s.jsx)(`span`,{className:`tabular-nums text-muted`,children:i}),d&&(0,s.jsx)(`button`,{type:`button`,onClick:d,"aria-label":`Add ${t} to queue`,className:`grid size-9 place-items-center hover:text-text ${f?`text-accent`:`text-muted`}`,children:(0,s.jsx)(`svg`,{viewBox:`0 0 24 24`,className:`size-5 fill-none stroke-current stroke-2`,"aria-hidden":!0,children:f?(0,s.jsx)(`path`,{d:`m5 12.5 4.5 4.5L19 7.5`}):(0,s.jsx)(`path`,{d:`M3 6h12M3 12h8M3 18h8M18 10v8m-4-4h8`})})}),(0,s.jsx)(`button`,{type:`button`,onClick:u,"aria-label":`${l?`Pause`:`Play`} ${t}`,className:`grid size-9 place-items-center rounded-full border border-accent-3 text-accent-3 hover:bg-accent-3 hover:text-void`,children:(0,s.jsx)(`svg`,{viewBox:`0 0 24 24`,className:`size-4 fill-current`,"aria-hidden":!0,children:l?(0,s.jsx)(`path`,{d:`M7 5h4v14H7zm6 0h4v14h-4z`}):(0,s.jsx)(`path`,{d:`M8 5v14l11-7z`})})}),(0,s.jsx)(`a`,{href:p??`#`,download:!0,"aria-label":`Download ${t}`,className:`text-muted hover:text-text`,children:(0,s.jsx)(`svg`,{viewBox:`0 0 24 24`,className:`size-5 fill-none stroke-current stroke-2`,"aria-hidden":!0,children:(0,s.jsx)(`path`,{d:`M12 3v12m0 0-4-4m4 4 4-4M5 21h14`})})})]})]})]})}var s;function c(){return(c=e((()=>{s=t(),n(),o.__docgenInfo={description:``,methods:[],displayName:`TrackRow`,props:{number:{required:!0,tsType:{name:`number`},description:``},title:{required:!0,tsType:{name:`string`},description:``},voice:{required:!1,tsType:{name:`string`},description:`Who sings the track (a character, the narrator or an ensemble). Shown under the title; the row looks as before without it.`},duration:{required:!1,tsType:{name:`string`},description:``},hasAudio:{required:!1,tsType:{name:`boolean`},description:`No audio uploaded yet: the row stays, playback and download are unavailable.`,defaultValue:{value:`true`,computed:!1}},lyricsHref:{required:!1,tsType:{name:`string`},description:``},current:{required:!1,tsType:{name:`boolean`},description:`This track is the one loaded in the player (playing or paused): highlights the row.`},playing:{required:!1,tsType:{name:`boolean`},description:`This track is audibly playing: the button shows pause and pauses on click.`},onPlay:{required:!1,tsType:{name:`signature`,type:`function`,raw:`() => void`,signature:{arguments:[],return:{name:`void`}}},description:``},onQueue:{required:!1,tsType:{name:`signature`,type:`function`,raw:`() => void`,signature:{arguments:[],return:{name:`void`}}},description:`Adds the track to the end of the play queue. The button is hidden when this is not provided.`},justQueued:{required:!1,tsType:{name:`boolean`},description:`This track was just added to the queue: the queue button shows a check in place of the plus. The owner of the state clears it after a moment.`},downloadHref:{required:!1,tsType:{name:`string`},description:``},unavailableLabel:{required:!1,tsType:{name:`string`},description:`Shown when there is no audio, e.g. a song that only has lyrics here.`,defaultValue:{value:`"Audio unavailable"`,computed:!1}}}}})))()}var l,u,d,f,p,m,h,g,_,v,y,b,x,S,C;function w(){return(w=e((()=>{l=t(),a(),c(),u={title:`Components/TrackRow`,component:o,args:{number:7,title:`First Song`,duration:`3:58`,lyricsHref:`#`,onQueue:()=>{}},decorators:[(e,{parameters:t})=>t.fullWidth?(0,l.jsx)(e,{}):(0,l.jsx)(`ul`,{className:`w-[36rem] max-w-full`,children:(0,l.jsx)(e,{})})]},d={},f={args:{current:!0,playing:!0}},p={args:{current:!0,playing:!1}},m={args:{justQueued:!0}},h={args:{hasAudio:!1,number:3,title:`Third Song`}},g={args:{voice:`Gordon`}},_={args:{voice:`Narrator`,hasAudio:!1,number:3,title:`Third Song`}},v={args:{title:`A Track Title Long Enough To Run Out Of Room On A Phone`,voice:`An Ensemble Of Several Characters Singing Together`}},y={tags:[`!dev`,`!autodocs`],parameters:{layout:`fullscreen`,fullWidth:!0},decorators:[e=>(0,l.jsx)(`div`,{className:`px-6`,children:(0,l.jsx)(e,{})})],render:()=>(0,l.jsxs)(`ol`,{className:`border-t border-line`,children:[(0,l.jsx)(o,{number:1,title:`Orientation`,voice:`Axiom`,duration:`3:58`,lyricsHref:`#`,onQueue:()=>{}}),(0,l.jsx)(o,{number:2,title:`Progress Bar`,voice:`Narrator`,duration:`2:41`,lyricsHref:`#`,onQueue:()=>{}}),(0,l.jsx)(o,{number:3,title:`A Track Title Long Enough To Run Out Of Room On A Phone`,voice:`An Ensemble Of Several Characters Singing Together`,hasAudio:!1,lyricsHref:`#`})]})},b=(e,t)=>i(`Track rows with voices`,`components-trackrow--voices-frame`,e,t),x=b(390,420),S=b(1280,420),C=[`Default`,`Playing`,`Paused`,`JustQueued`,`NoAudioYet`,`WithVoice`,`WithVoiceNoAudio`,`LongTitleAndVoice`,`VoicesFrame`,`VoicesPhone`,`VoicesDesktop`],d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  args: {
    current: true,
    playing: true
  }
}`,...f.parameters?.docs?.source}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  args: {
    current: true,
    playing: false
  }
}`,...p.parameters?.docs?.source}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  args: {
    justQueued: true
  }
}`,...m.parameters?.docs?.source}}},h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  args: {
    hasAudio: false,
    number: 3,
    title: "Third Song"
  }
}`,...h.parameters?.docs?.source}}},g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  args: {
    voice: "Gordon"
  }
}`,...g.parameters?.docs?.source}}},_.parameters={..._.parameters,docs:{..._.parameters?.docs,source:{originalSource:`{
  args: {
    voice: "Narrator",
    hasAudio: false,
    number: 3,
    title: "Third Song"
  }
}`,..._.parameters?.docs?.source}}},v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  args: {
    title: "A Track Title Long Enough To Run Out Of Room On A Phone",
    voice: "An Ensemble Of Several Characters Singing Together"
  }
}`,...v.parameters?.docs?.source}}},y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`{
  tags: ["!dev", "!autodocs"],
  // The site's own container width and gutter (px-6), so the desktop frame is not capped at the meta's 36rem list.
  parameters: {
    layout: "fullscreen",
    fullWidth: true
  },
  decorators: [Story => <div className="px-6"><Story /></div>],
  render: () => <ol className="border-t border-line">
      <TrackRow number={1} title="Orientation" voice="Axiom" duration="3:58" lyricsHref="#" onQueue={() => {}} />
      <TrackRow number={2} title="Progress Bar" voice="Narrator" duration="2:41" lyricsHref="#" onQueue={() => {}} />
      <TrackRow number={3} title="A Track Title Long Enough To Run Out Of Room On A Phone" voice="An Ensemble Of Several Characters Singing Together" hasAudio={false} lyricsHref="#" />
    </ol>
}`,...y.parameters?.docs?.source},description:{story:`A short tracklist with a voice on each row, inside the sized frames below, which need a real viewport width.`,...y.parameters?.docs?.description}}},x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`voicesAt(390, 420)`,...x.parameters?.docs?.source}}},S.parameters={...S.parameters,docs:{...S.parameters?.docs,source:{originalSource:`voicesAt(1280, 420)`,...S.parameters?.docs?.source}}}})))()}w();export{d as Default,m as JustQueued,v as LongTitleAndVoice,h as NoAudioYet,p as Paused,f as Playing,S as VoicesDesktop,y as VoicesFrame,x as VoicesPhone,g as WithVoice,_ as WithVoiceNoAudio,C as __namedExportsOrder,u as default};