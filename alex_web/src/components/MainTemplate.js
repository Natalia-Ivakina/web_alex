import React, {useState, useEffect, useRef} from "react";
import {useQuery, useQueryClient} from "@tanstack/react-query";
import {loadHomeVideos} from "../services/videoService";
import MainCard from "./MainCard";
import NavBar from "./NavBar";
import {useAuth} from "../contexts/AuthContext";
import "../styles/VideoCardMain.css";
import "../styles/Home.css";
import "../styles/HomeEffects.css";
import LogoutButtonComponent from "../components/LogoutButton";
import GlitchText from "../effects/GlitchText";

const MainTemplate = ({apiType}) => {
    const {isAuthenticated} = useAuth();

    const queryClient = useQueryClient();
    const [flippedIndex, setFlippedIndex] = useState(null);
    const cardsRef = useRef([]);
    const [message, setMessage] = useState("");
    const [isSmallScreen, setIsSmallScreen] = useState(false);

    //size of screen
    useEffect(() => {
        const handleResize = () => {
            setIsSmallScreen(window.innerWidth <= 900);
        };
        window.addEventListener("resize", handleResize);
        handleResize();

        return () => window.removeEventListener("resize", handleResize);
    }, []);

    // fetch & cache videos
    const {
        data: videos = [],
        //error: videosError,
        //isLoading: videosLoading,
        refetch: refetchVideos,
    } = useQuery({
        queryKey: ["videos"],
        queryFn: () => loadHomeVideos(),
        staleTime: 1000 * 60 * 5, //5 min
    });

    const extractVideoId = (url) => {
        const regex = /(?:v=|\/)([0-9A-Za-z_-]{11})/;
        const match = url.match(regex);
        return match ? match[1] : null;
    };

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (flippedIndex !== null) {
                const clickedOutside = cardsRef.current.every(
                    (cardRef, index) =>
                        index !== flippedIndex ||
                        (cardRef && !cardRef.contains(event.target)),
                );

                if (clickedOutside) {
                    setFlippedIndex(null);
                }
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [flippedIndex]);

    const setCardRef = (index, element) => {
        cardsRef.current[index] = element;
    };


    //timer
    useEffect(() => {
        if (message) {
            const timer = setTimeout(() => {
                setMessage("");
            }, 5000);
            return () => clearTimeout(timer);
        }
    }, [message]);

    // after any change - fetch
    const afterCRUDVideo = () => refetchVideos();

    //render card
    const [isPaused, setIsPaused] = useState(false);

    const pause = () => setIsPaused(true);
    const play = () => setIsPaused(false);

    // useEffect(() => {
    //     const handleClick = () => setIsPaused(p => !p);
    //     document.addEventListener('click', handleClick);
    //     return () => document.removeEventListener('click', handleClick);
    // }, []);

    const renderCard = (index) => (
        <MainCard
            key={index}
            index={index}
            videoId={extractVideoId(videos[index]?.link || "")}
            flippedIndex={flippedIndex}
            setFlippedIndex={setFlippedIndex}
            setCardRef={setCardRef}
            auth={isAuthenticated}
            color={videos[index]?.color || ""}
            apiType={apiType}
            onReplace={afterCRUDVideo}
            onChangeColor={afterCRUDVideo}
        />
    );

    //number of light-cell
    const leftColumnRef = useRef(null);
    const [lightCellCount, setLightCellCount] = useState(8);

    useEffect(() => {
        const updateCount = () => {
            if (leftColumnRef.current) {
                const columnHeight = leftColumnRef.current.offsetHeight;
                const cellSize = 32 + 24;
                const count = Math.floor(columnHeight / cellSize);
                setLightCellCount(Math.max(1, count));
            }
        };

        updateCount();
        window.addEventListener('resize', updateCount);
        return () => window.removeEventListener('resize', updateCount);
    }, [isSmallScreen]);

    return !isSmallScreen ? (
        <div className="film-grid">
            <div className="empty-cell" id="empty-cell-1-noise"></div>
            <div className="photo-cell">
                <div className="photo-cell">
                    {/*<img src="./Mark.png" id="photomark" alt=""></img>*/}
                    <p id="photomark">16+01 2345 456-1234+02</p>
                </div>
            </div>
            <div className="film-cell">
                <LogoutButtonComponent></LogoutButtonComponent>
                <div className="film-strip" style={{ animationPlayState: isPaused ? 'paused' : 'running' }}
                     onMouseEnter={pause}
                     onMouseLeave={play}>
                    {/* video */}
                    {renderCard(0)}
                    {renderCard(1)}
                    {renderCard(2)}
                    {renderCard(3)}
                    {/* double */}
                    {renderCard(0)}
                    {renderCard(1)}
                    {renderCard(2)}
                    {renderCard(3)}
                </div>
            </div>
            <div className="photo-cell"></div>
            <div className="info-cell" >
                <div className="info" id="homeNav">
                    <NavBar/>
                </div>
                <div className="top-transparent">
                    <div className="info">
                        <p>Edited by</p>
                    </div>
                    <div className="info">
                        <p>Directed by</p>
                    </div>
                    <div className="info">
                        <p>Color Grading by</p>
                    </div>
                </div>
                <div className="photo-cell">
                    <p className="photoName" data-text="Alex Akimov">ALEX AKIMOV</p>
                    {/*<GlitchText text="ALEX Akimov" />*/}
                </div>
                <div className="bottom-transparent">
                    <div className="info">
                        <p>Sound Editing by</p>
                    </div>
                    <div className="info">
                        <p>Visual Effects by</p>
                    </div>
                    <div className="info">
                        <p>Written by</p>
                    </div>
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
                <div className="film-strip film-strip--reverse"
                     style={{ animationPlayState: isPaused ? 'paused' : 'running' }}
                     onMouseEnter={pause}
                     onMouseLeave={play}>
                    {renderCard(4)}
                    {renderCard(5)}
                    {renderCard(6)}
                    {renderCard(7)}
                    {/* double */}
                    {renderCard(4)}
                    {renderCard(5)}
                    {renderCard(6)}
                    {renderCard(7)}
                </div>
            </div>
            <div className="photo-cell">
                <div className="photo">
                    <p id="top17">▶17</p>
                </div>
                <div className="photo">
                    <p id="top20">▶20</p>
                </div>
                <div className="photo">
                    <p id="bottom17">17</p>
                </div>
                <div className="photo">
                    <p id="bottom20">20</p>
                </div>
            </div>
            <div className="empty-cell"></div>
        </div>
    ) : (
        <div className="page-root">
            <div className="mobile-menu">
                <div><span><i className="fa-solid fa-house"></i></span></div>
                <div className="mobile-menu-middle-part"><div>AMV</div><div>Projects</div><div>Reels</div></div>
                <div><span><i className="fa-solid fa-envelope"></i></span></div>
                {/*<NavBar/>*/}
                {/*<LogoutButtonComponent></LogoutButtonComponent>*/}
            </div>
            <div className="empty-cell film-grid-wrapper">
                <div className="film-grid">
                    <div className="empty-cell light-column" ref={leftColumnRef}>
                        {Array.from({length: lightCellCount}, (_, i) => (
                            <div key={i} className="light-cell"></div>
                        ))}
                    </div>
                    <div className="empty-cell film-strip-cell">
                        <div className="film-strip"
                             style={{animationPlayState: isPaused ? 'paused' : 'running'}}>
                            <div className="logo-cell">
                                <p>Edited by</p>
                            </div>
                            <div className="empty-cell">
                                {renderCard(0)}
                            </div>
                            <div className="logo-cell">
                                <p>Directed by</p>
                            </div>
                            <div className="empty-cell">
                                {renderCard(1)}
                            </div>
                            <div className="logo-cell">
                                <p>Color Grading by</p>
                            </div>
                            <div className="empty-cell">
                                {renderCard(2)}
                            </div>
                            <div className="logo-cell">
                                <p>Directed by</p>
                            </div>
                            <div className="empty-cell">
                                {renderCard(3)}
                            </div>
                            <div className="logo-cell">
                                <p>Sound Editing by</p>
                            </div>
                            <div className="empty-cell">
                                {renderCard(4)}
                            </div>
                            <div className="logo-cell">
                                <p>Visual Effects by</p>
                            </div>
                            <div className="empty-cell">
                                {renderCard(5)}
                            </div>
                            <div className="logo-cell">
                                <p>Written by</p>
                            </div>
                            <div className="empty-cell">
                                {renderCard(6)}
                            </div>
                        </div>
                    </div>
                    <div className="empty-cell light-column">
                        {Array.from({length: lightCellCount}, (_, i) => (
                            <div key={i} className="light-cell"></div>
                        ))}
                    </div>
                </div>
            </div>
            <div className="mobile-bottom">
                <div></div>
                <div id="bottomPhotoName"><p id="smallPhotoName" className="photoName" data-text="Alex Akimov">ALEX
                    AKIMOV</p></div>
                <div></div>
            </div>
        </div>
    );
};

export default MainTemplate;
