function elementProps({ class: className, ...attributes }) {
  return { ...attributes, className };
}

export function DocumentContent({ fragments }) {
  return fragments.map(({ tag: Tag, attrs, html }, index) => (
    <Tag
      key={index}
      {...elementProps(attrs)}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  ));
}

export function DocumentShell({ document, children }) {
  const { htmlAttrs, bodyAttrs, links, headStyle, headScript, scripts, mainLoader } = document;
  const hasForm = bodyAttrs['data-page'] === 'contact' || bodyAttrs['data-page'] === 'get-estimate';

  return (
    <html {...htmlAttrs} suppressHydrationWarning>
      <head>
        {links.map((link, index) => <link key={index} {...link} />)}
        <script dangerouslySetInnerHTML={{ __html: headScript }} />
        <style dangerouslySetInnerHTML={{ __html: headStyle }} />
      </head>
      <body {...elementProps(bodyAttrs)} suppressHydrationWarning>
        {children}
        {hasForm && <script src="/concept-forms.js" />}
        {scripts.map(script => <script key={script.src} {...script} />)}
        <script dangerouslySetInnerHTML={{
          __html: 'gsap.registerPlugin(ScrollTrigger, Flip, SplitText, CustomEase, Observer);\n' + mainLoader,
        }} />
      </body>
    </html>
  );
}
