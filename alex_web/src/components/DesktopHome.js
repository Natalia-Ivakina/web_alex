import React from "react";
import NavBar from "./NavBar";
import LogoutButtonComponent from "../components/LogoutButton";

const DesktopHome = ({ renderCard, isPaused, pause, play, flippedIndex  }) => (
    <div className="film-grid">
        <div className="empty-cell" id="empty-cell-1-noise"></div>
        <div className="photo-cell">
            <div className="photo-cell">
                <p id="photomark">16+01 2345 456-1234+02</p>
            </div>
        </div>
        <div className="film-cell">
            <LogoutButtonComponent />
            <div className="film-strip" id="left-video-column" style={{ animationPlayState: (isPaused || flippedIndex !== null) ? "paused" : "running" }}
                 onMouseEnter={pause} onMouseLeave={play}>
                <div className="film-half">
                    {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => renderCard(i))}
                </div>
                <div className="film-half">
                    {[10, 11, 12, 13, 14, 15, 16, 17, 18, 19].map(i => renderCard(i))}
                </div>
            </div>
        </div>
        <div className="photo-cell"></div>
        <div className="info-cell">
            <div className="info" id="homeNav">
                <NavBar />
            </div>
            <div className="top-transparent">
                <div className="info"><p>Edited by</p></div>
                <div className="info"><p>Directed by</p></div>
                <div className="info"><p>Color Grading by</p></div>
            </div>
            <div className="photo-cell">
                <p className="photoName" data-text="ALEX AKIMOV">ALEX AKIMOV</p>
            </div>
            <div className="bottom-transparent">
                <div className="info"><p>Sound Editing by</p></div>
                <div className="info"><p>Visual Effects by</p></div>
                <div className="info"><p>Written by</p></div>
            </div>
            <div className="info">
                <div className="row developer" id="homeFooter">
                    <span>Design and Development by </span>
                    <a href="www.linkedin.com/in/ivnata">Natalia Ivakina</a>
                    <span>~ 2025</span>
                </div>
            </div>
        </div>
        <div className="photo-cell"></div>
        <div className="film-cell">
            <div className="film-strip film-strip--reverse" id="right-video-column"
                 style={{ animationPlayState: (isPaused || flippedIndex !== null) ? "paused" : "running" }}
                 onMouseEnter={pause} onMouseLeave={play}>
                <div className="film-half">
                    {[20, 21, 22, 23, 24, 25, 26, 27, 28, 29].map(i => renderCard(i))}
                </div>
                <div className="film-half">
                    {[30, 31, 32, 33, 34, 35, 36, 37, 38, 39].map(i => renderCard(i))}
                </div>
            </div>
        </div>
        <div className="photo-cell">
            <div className="photo"><p id="top17">▶17</p></div>
            <div className="photo"><p id="top20">▶20</p></div>
            <div className="photo"><p id="bottom17">17</p></div>
            <div className="photo"><p id="bottom20">20</p></div>
        </div>
        <div className="empty-cell"></div>
    </div>
);

export default DesktopHome;