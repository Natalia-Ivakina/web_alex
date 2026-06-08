import React from "react";
import { Link, NavLink } from "react-router-dom";

const labels = [
    "Edited by",
    "Directed by",
    "Color Grading by",
    "Sound Editing by",
    "Visual Effects by",
    "Written by",
];

const videoCount = 40;

const mobileCards = Array.from({ length: videoCount }, (_, i) => ({
    label: labels[i % labels.length],
    index: i,
}));

const half = Math.floor(videoCount / 2);
const firstHalf = mobileCards.slice(0, half);
const secondHalf = mobileCards.slice(half);

const MobileHome = ({ renderCard, isPaused, pause, play, flippedIndex, lightCellCount, leftColumnRef }) => (
    <div className="page-root">
        <div className="mobile-menu">
            <Link to="/"><span><i className="fa-solid fa-house"></i></span></Link>
            <div className="mobile-menu-middle-part">
                <NavLink to="/projects">Projects</NavLink>
                <NavLink to="/amv">AMV</NavLink>
                <NavLink to="/showreels">Reels</NavLink>
                <NavLink to="/about">About</NavLink>
            </div>
            <Link to="/contact"><span><i className="fa-solid fa-envelope"></i></span></Link>
        </div>

        <div className="empty-cell film-grid-wrapper">
            <div className="film-grid">
                <div className="empty-cell light-column" ref={leftColumnRef}>
                    {Array.from({ length: lightCellCount }, (_, i) => (
                        <div key={i} className="light-cell" />
                    ))}
                </div>
                <div className="film-strip-cell">
                    <div className="film-strip"
                         style={{animationPlayState: (isPaused || flippedIndex !== null) ? "paused" : "running"}}>
                        <div className="film-half">
                            {firstHalf.map(({label, index}) => (
                                <React.Fragment key={index}>
                                    <div className="logo-cell"><p>{label}</p></div>
                                    <div className="empty-cell video-cell">{renderCard(index)}</div>
                                </React.Fragment>
                            ))}
                        </div>
                        <div className="film-half">
                            {secondHalf.map(({label, index}) => (
                                <React.Fragment key={index}>
                                    <div className="logo-cell"><p>{label}</p></div>
                                    <div className="empty-cell video-cell">{renderCard(index)}</div>
                                </React.Fragment>
                            ))}
                        </div>
                    </div>
                </div>
                <div className="empty-cell light-column">
                    {Array.from({length: lightCellCount}, (_, i) => (
                        <div key={i} className="light-cell"/>
                    ))}
                </div>
            </div>
        </div>

        <div className="mobile-bottom">
            <div/>
            <div id="bottomPhotoName">
                <p id="smallPhotoName" className="photoName" data-text="Alex Akimov">ALEX AKIMOV</p>
            </div>
            <div/>
        </div>
    </div>
);

export default MobileHome;