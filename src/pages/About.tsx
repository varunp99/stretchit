import { useEffect } from 'react';
import { Link } from 'react-router-dom';

export default function About() {
  useEffect(() => { document.title = 'About | stretch it'; }, []);
  return (
    <div className="page">
      <main className="about">
        <h1>About stretch it</h1>
        <p>Choose a muscle on the body to find a stretch for it, with steps, tips, sources and a video.</p>
        <h2>Author</h2>
        <p>Made by <a href="https://github.com/varunp99">varunp99</a> on GitHub.</p>
        <h2>3D model</h2>
        <p>Model adapted from <a href="https://www.z-anatomy.com">Z-Anatomy</a> (CC BY-SA 4.0) and BodyParts3D, The Database Center for Life Science (CC BY-SA 2.1 Japan).</p>
        <p>The female body is the same model reshaped to typical female proportions, with breast tissue added. It is an illustration, not a scan of a woman.</p>
        <p>The adapted model is shared under <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>. <a href={`${import.meta.env.BASE_URL}models/LICENSE.txt`}>See what was changed</a>.</p>
        <h2>Medical advice</h2>
        <p>General information, not medical advice.</p>
        <p className="back"><Link to="/">Back to the body map</Link></p>
      </main>
    </div>
  );
}
