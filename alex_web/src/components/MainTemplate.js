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

    useEffect(() => {
        const handleClick = () => setIsPaused(p => !p);
        document.addEventListener('click', handleClick);
        return () => document.removeEventListener('click', handleClick);
    }, []);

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

    return !isSmallScreen ? (
        <div className="film-grid">
            <div className="empty-cell" id="empty-cell-1-noise"></div>
            <div className="photo-cell">
                <div className="photo-cell">
                    {/*<img src="./Mark.png" id="photomark" alt=""></img>*/}
                    <p id="photomark">16+01 2345 456-1234+02</p>
                </div>
            </div>
            {/*<div className="film-cell">*/}

            {/*    <MainCard*/}
            {/*        index={0}*/}
            {/*        videoId={extractVideoId(videos[0]?.link || "")}*/}
            {/*        flippedIndex={flippedIndex}*/}
            {/*        setFlippedIndex={setFlippedIndex}*/}
            {/*        setCardRef={setCardRef}*/}
            {/*        auth={isAuthenticated}*/}
            {/*        color={videos[0]?.color || ""}*/}
            {/*        apiType={apiType}*/}
            {/*        onReplace={afterCRUDVideo}*/}
            {/*        onChangeColor={afterCRUDVideo}*/}
            {/*    />*/}
            {/*    <MainCard*/}
            {/*        index={1}*/}
            {/*        videoId={extractVideoId(videos[1]?.link || "")}*/}
            {/*        flippedIndex={flippedIndex}*/}
            {/*        setFlippedIndex={setFlippedIndex}*/}
            {/*        setCardRef={setCardRef}*/}
            {/*        auth={isAuthenticated}*/}
            {/*        color={videos[1]?.color || ""}*/}
            {/*        apiType={apiType}*/}
            {/*        onReplace={afterCRUDVideo}*/}
            {/*        onChangeColor={afterCRUDVideo}*/}
            {/*    />*/}

            {/*    <MainCard*/}
            {/*        index={2}*/}
            {/*        videoId={extractVideoId(videos[2]?.link || "")}*/}
            {/*        flippedIndex={flippedIndex}*/}
            {/*        setFlippedIndex={setFlippedIndex}*/}
            {/*        setCardRef={setCardRef}*/}
            {/*        auth={isAuthenticated}*/}
            {/*        color={videos[2]?.color || ""}*/}
            {/*        apiType={apiType}*/}
            {/*        onReplace={afterCRUDVideo}*/}
            {/*        onChangeColor={afterCRUDVideo}*/}
            {/*    />*/}
            {/*    <MainCard*/}
            {/*        index={3}*/}
            {/*        videoId={extractVideoId(videos[3]?.link || "")}*/}
            {/*        flippedIndex={flippedIndex}*/}
            {/*        setFlippedIndex={setFlippedIndex}*/}
            {/*        setCardRef={setCardRef}*/}
            {/*        auth={isAuthenticated}*/}
            {/*        color={videos[3]?.color || ""}*/}
            {/*        apiType={apiType}*/}
            {/*        onReplace={afterCRUDVideo}*/}
            {/*        onChangeColor={afterCRUDVideo}*/}
            {/*    />*/}
            {/*</div>*/}
            <div className="film-cell">
                <LogoutButtonComponent></LogoutButtonComponent>
                <div className="film-strip" style={{animationPlayState: isPaused ? 'paused' : 'running'}}>
                    {/* video */}
                    {renderCard(0)}
                    {renderCard(1)}
                    {renderCard(2)}
                    {renderCard(3)}
                    {/* дубль для бесшовной петли */}
                    {renderCard(0)}
                    {renderCard(1)}
                    {renderCard(2)}
                    {renderCard(3)}
                </div>
            </div>
            <div className="photo-cell"></div>
            <div className="info-cell">
                <div className="info" id="homeNav">
                    <NavBar/>
                </div>
                <div className="top-transparent">
                    <div className="info">
                        {/*<img src="./Video-editing.png" alt=""></img>*/}
                        <p>Edited by</p>
                    </div>
                    <div className="info">
                        {/*<img src="./Directed.png" alt=""></img>*/}
                        <p>Directed by</p>
                    </div>
                    <div className="info">
                        {/*<img src="./Color_Grading.png" alt=""></img>*/}
                        <p>Color Grading by</p>
                    </div>
                </div>
                <div className="photo-cell">
                    {/*<img src="./Alex_Logo1.png" id="photoName" alt=""></img>*/}
                    <p className="photoName" data-text="Alex Akimov">ALEX AKIMOV</p>
                    {/*<GlitchText text="ALEX Akimov" />*/}
                </div>
                <div className="bottom-transparent">
                    <div className="info">
                        {/*<img src="./Sound_design.png" alt=""></img>*/}
                        <p>Sound Editing by</p>
                    </div>
                    <div className="info">
                        {/*<img src="./VFX_1.png" alt=""></img>*/}
                        <p>Visual Effects by</p>
                    </div>
                    <div className="info">
                        {/*<img src="./Written_story.png" alt=""></img>*/}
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
            {/*<div className="film-cell">*/}
            {/*    /!*<MainCard*!/*/}
            {/*    /!*  index={2}*!/*/}
            {/*    /!*  videoId={extractVideoId(videos[2]?.link || "")}*!/*/}
            {/*    /!*  flippedIndex={flippedIndex}*!/*/}
            {/*    /!*  setFlippedIndex={setFlippedIndex}*!/*/}
            {/*    /!*  setCardRef={setCardRef}*!/*/}
            {/*    /!*  auth={isAuthenticated}*!/*/}
            {/*    /!*  color={videos[2]?.color || ""}*!/*/}
            {/*    /!*  apiType={apiType}*!/*/}
            {/*    /!*  onReplace={afterCRUDVideo}*!/*/}
            {/*    /!*  onChangeColor={afterCRUDVideo}*!/*/}
                {/*/>*/}
            {/*    /!*<MainCard*!/*/}
            {/*    /!*  index={3}*!/*/}
            {/*    /!*  videoId={extractVideoId(videos[3]?.link || "")}*!/*/}
            {/*    /!*  flippedIndex={flippedIndex}*!/*/}
            {/*    /!*  setFlippedIndex={setFlippedIndex}*!/*/}
            {/*    /!*  setCardRef={setCardRef}*!/*/}
            {/*    /!*  auth={isAuthenticated}*!/*/}
            {/*    /!*  color={videos[3]?.color || ""}*!/*/}
            {/*    /!*  apiType={apiType}*!/*/}
            {/*    /!*  onReplace={afterCRUDVideo}*!/*/}
            {/*    /!*  onChangeColor={afterCRUDVideo}*!/*/}
                {/*/>*/}
            {/*    <MainCard*/}
            {/*        index={4}*/}
            {/*        videoId={extractVideoId(videos[4]?.link || "")}*/}
            {/*        flippedIndex={flippedIndex}*/}
            {/*        setFlippedIndex={setFlippedIndex}*/}
            {/*        setCardRef={setCardRef}*/}
            {/*        auth={isAuthenticated}*/}
            {/*        color={videos[4]?.color || ""}*/}
            {/*        apiType={apiType}*/}
            {/*        onReplace={afterCRUDVideo}*/}
            {/*        onChangeColor={afterCRUDVideo}*/}
            {/*    />*/}
            {/*    <MainCard*/}
            {/*        index={5}*/}
            {/*        videoId={extractVideoId(videos[5]?.link || "")}*/}
            {/*        flippedIndex={flippedIndex}*/}
            {/*        setFlippedIndex={setFlippedIndex}*/}
            {/*        setCardRef={setCardRef}*/}
            {/*        auth={isAuthenticated}*/}
            {/*        color={videos[5]?.color || ""}*/}
            {/*        apiType={apiType}*/}
            {/*        onReplace={afterCRUDVideo}*/}
            {/*        onChangeColor={afterCRUDVideo}*/}
            {/*    />*/}
            {/*    <MainCard*/}
            {/*        index={6}*/}
            {/*        videoId={extractVideoId(videos[6]?.link || "")}*/}
            {/*        flippedIndex={flippedIndex}*/}
            {/*        setFlippedIndex={setFlippedIndex}*/}
            {/*        setCardRef={setCardRef}*/}
            {/*        auth={isAuthenticated}*/}
            {/*        color={videos[6]?.color || ""}*/}
            {/*        apiType={apiType}*/}
            {/*        onReplace={afterCRUDVideo}*/}
            {/*        onChangeColor={afterCRUDVideo}*/}
            {/*    />*/}
            {/*    <MainCard*/}
            {/*        index={7}*/}
            {/*        videoId={extractVideoId(videos[7]?.link || "")}*/}
            {/*        flippedIndex={flippedIndex}*/}
            {/*        setFlippedIndex={setFlippedIndex}*/}
            {/*        setCardRef={setCardRef}*/}
            {/*        auth={isAuthenticated}*/}
            {/*        color={videos[7]?.color || ""}*/}
            {/*        apiType={apiType}*/}
            {/*        onReplace={afterCRUDVideo}*/}
            {/*        onChangeColor={afterCRUDVideo}*/}
            {/*    />*/}
            {/*</div>*/}
            <div className="film-cell">
                <div className="film-strip film-strip--reverse"
                     style={{animationPlayState: isPaused ? 'paused' : 'running'}}>
                    {renderCard(4)}
                    {renderCard(5)}
                    {renderCard(6)}
                    {renderCard(7)}
                    {renderCard(4)}
                    {renderCard(5)}
                    {renderCard(6)}
                    {renderCard(7)}
                </div>
            </div>
            <div className="photo-cell">
                <div className="photo">
                    {/*<img src="./17_2.png" id="top17" alt=""></img>*/}
                    <p id="top17">▶17</p>
                </div>
                <div className="photo">
                    {/*<img src="./20_2.png" id="top20" alt=""></img>*/}
                    <p id="top20">▶20</p>
                </div>
                <div className="photo">
                    {/*<img src="./17.png" id="bottom17" alt=""></img>*/}
                    <p id="bottom17">17</p>
                </div>
                <div className="photo">
                    {/*<img src="./20.png" id="bottom20" alt=""></img>*/}
                    <p id="bottom20">20</p>
                </div>
            </div>
            <div className="empty-cell"></div>

            {/*  <div className="empty-cell"></div>*/}
            {/*  <div className="photo-cell">*/}
            {/*      /!*<img src="./Mark.png" id="photomark" alt=""></img>*!/*/}
            {/*      <p id="photomark">16+01 2345 456-1234+02</p>*/}
            {/*  </div>*/}
            {/*  <div className="photo-cell"></div>*/}
            {/*<div className="photo-cell"></div>*/}
            {/*  <div className="photo-cell">*/}
            {/*      /!*<img src="./Alex_Logo1.png" id="photoName" alt=""></img>*!/*/}
            {/*      <p className="photoName" data-text="Alex Akimov">ALEX AKIMOV</p>*/}
            {/*      /!*<GlitchText text="ALEX Akimov" />*!/*/}
            {/*  </div>*/}
            {/*  <div className="photo-cell"></div>*/}
            {/*  <div className="photo-cell"></div>*/}
            {/*<div className="photo-cell"></div>*/}
            {/*<div className="empty-cell"></div>*/}
            {/*<div className="empty-cell"></div>*/}
            {/*<div className="photo-cell"></div>*/}
            {/*<div className="film-cell">*/}
            {/*  <MainCard*/}
            {/*    index={4}*/}
            {/*    videoId={extractVideoId(videos[4]?.link || "")}*/}
            {/*    flippedIndex={flippedIndex}*/}
            {/*    setFlippedIndex={setFlippedIndex}*/}
            {/*    setCardRef={setCardRef}*/}
            {/*    auth={isAuthenticated}*/}
            {/*    color={videos[4]?.color || ""}*/}
            {/*    apiType={apiType}*/}
            {/*    onReplace={afterCRUDVideo}*/}
            {/*    onChangeColor={afterCRUDVideo}*/}
            {/*  />*/}
            {/*  <MainCard*/}
            {/*    index={5}*/}
            {/*    videoId={extractVideoId(videos[5]?.link || "")}*/}
            {/*    flippedIndex={flippedIndex}*/}
            {/*    setFlippedIndex={setFlippedIndex}*/}
            {/*    setCardRef={setCardRef}*/}
            {/*    auth={isAuthenticated}*/}
            {/*    color={videos[5]?.color || ""}*/}
            {/*    apiType={apiType}*/}
            {/*    onReplace={afterCRUDVideo}*/}
            {/*    onChangeColor={afterCRUDVideo}*/}
            {/*  />*/}

            {/*</div>*/}
            {/*<div className="photo-cell"></div>*/}
            {/*<div className="info-cell">*/}
            {/*  <div className="bottom-transparent">*/}
            {/*    <div className="info">*/}
            {/*      /!*<img src="./Sound_design.png" alt=""></img>*!/*/}
            {/*        <p>Sound Editing by</p>*/}
            {/*    </div>*/}
            {/*      <div className="info">*/}
            {/*          /!*<img src="./VFX_1.png" alt=""></img>*!/*/}
            {/*          <p>Visual Effects by</p>*/}
            {/*      </div>*/}
            {/*      <div className="info">*/}
            {/*          /!*<img src="./Written_story.png" alt=""></img>*!/*/}
            {/*          <p>Written by</p>*/}
            {/*      </div>*/}
            {/*  </div>*/}
            {/*    <div className="info">*/}
            {/*    <div className="row developer" id="homeFooter">*/}
            {/*      <span>Design and Development by </span>*/}
            {/*      <a href="www.linkedin.com/in/ivnata">Natalia Ivakina</a>*/}
            {/*      <span>~ 2025</span>*/}
            {/*    </div>*/}
            {/*  </div>*/}
            {/*</div>*/}
            {/*<div className="photo-cell"></div>*/}
            {/*<div className="film-cell">*/}
            {/*  <MainCard*/}
            {/*    index={6}*/}
            {/*    videoId={extractVideoId(videos[6]?.link || "")}*/}
            {/*    flippedIndex={flippedIndex}*/}
            {/*    setFlippedIndex={setFlippedIndex}*/}
            {/*    setCardRef={setCardRef}*/}
            {/*    auth={isAuthenticated}*/}
            {/*    color={videos[6]?.color || ""}*/}
            {/*    apiType={apiType}*/}
            {/*    onReplace={afterCRUDVideo}*/}
            {/*    onChangeColor={afterCRUDVideo}*/}
            {/*  />*/}
            {/*  <MainCard*/}
            {/*    index={7}*/}
            {/*    videoId={extractVideoId(videos[7]?.link || "")}*/}
            {/*    flippedIndex={flippedIndex}*/}
            {/*    setFlippedIndex={setFlippedIndex}*/}
            {/*    setCardRef={setCardRef}*/}
            {/*    auth={isAuthenticated}*/}
            {/*    color={videos[7]?.color || ""}*/}
            {/*    apiType={apiType}*/}
            {/*    onReplace={afterCRUDVideo}*/}
            {/*    onChangeColor={afterCRUDVideo}*/}
            {/*  />*/}
            {/*</div>*/}
            {/*<div className="photo-cell">*/}
            {/*    <div className="photo">*/}
            {/*        /!*<img src="./17.png" id="bottom17" alt=""></img>*!/*/}
            {/*        <p id="bottom17">17</p>*/}
            {/*    </div>*/}
            {/*    <div className="photo">*/}

            {/*        /!*<img src="./20.png" id="bottom20" alt=""></img>*!/*/}
            {/*        <p id="bottom20">20</p>*/}
            {/*    </div>*/}
            {/*</div>*/}
            {/*<div className="empty-cell"></div>*/}
        </div>
    ) : (
        <div className="film-grid">
            <div className="empty-cell"></div>
            <div className="empty-cell"></div>
            <div className="empty-cell">
                <NavBar/>
                <LogoutButtonComponent></LogoutButtonComponent>
            </div>
            <div className="empty-cell"></div>
            <div className="logo-cell">
                {/*<img src="./Alex_Logo1.png" id="smallName" alt="" />*/}
                <p id="smallPhotoName" className="photoName" data-text="Alex Akimov">ALEX AKIMOV</p>
            </div>
            <div className="empty-cell"></div>
            <div className="empty-cell">
                <div className="light-cell"></div>
                <div className="light-cell"></div>
                <div className="light-cell"></div>
                <div className="light-cell"></div>
                <div className="light-cell"></div>
            </div>
            <div className="empty-cell">
                <MainCard
                    index={0}
                    videoId={extractVideoId(videos[0]?.link || "")}
                    flippedIndex={flippedIndex}
                    setFlippedIndex={setFlippedIndex}
                    setCardRef={setCardRef}
                    auth={isAuthenticated}
                    color={videos[0]?.color || ""}
                    apiType={apiType}
                    onReplace={afterCRUDVideo}
                    onChangeColor={afterCRUDVideo}
                />
            </div>
            <div className="empty-cell">
                <div className="light-cell"></div>
                <div className="light-cell"></div>
                <div className="light-cell"></div>
                <div className="light-cell"></div>
                <div className="light-cell"></div>
            </div>
            <div className="empty-cell"></div>
            <div className="logo-cell">
                {/*<img src="./Video-editing.png" alt=""></img>*/}
                <p>Edited by</p>
            </div>
            <div className="empty-cell"></div>
            <div className="empty-cell">
                <div className="light-cell"></div>
                <div className="light-cell"></div>
                <div className="light-cell"></div>
                <div className="light-cell"></div>
                <div className="light-cell"></div>
            </div>
            <div className="empty-cell">
                <MainCard
                    index={1}
                    videoId={extractVideoId(videos[1]?.link || "")}
                    flippedIndex={flippedIndex}
                    setFlippedIndex={setFlippedIndex}
                    setCardRef={setCardRef}
                    auth={isAuthenticated}
                    color={videos[1]?.color || ""}
                    apiType={apiType}
                    onReplace={afterCRUDVideo}
                    onChangeColor={afterCRUDVideo}
                />
            </div>
            <div className="empty-cell">
                <div className="light-cell"></div>
                <div className="light-cell"></div>
                <div className="light-cell"></div>
                <div className="light-cell"></div>
                <div className="light-cell"></div>
            </div>
            <div className="empty-cell"></div>
            <div className="logo-cell">
                {/*<img src="./Directed.png" alt=""></img>*/}
                <p>Directed by</p>
            </div>
            <div className="empty-cell"></div>
            <div className="empty-cell">
                <div className="light-cell"></div>
                <div className="light-cell"></div>
                <div className="light-cell"></div>
                <div className="light-cell"></div>
                <div className="light-cell"></div>
            </div>

            <div className="empty-cell">
                <MainCard
                    index={2}
                    videoId={extractVideoId(videos[2]?.link || "")}
                    flippedIndex={flippedIndex}
                    setFlippedIndex={setFlippedIndex}
                    setCardRef={setCardRef}
                    auth={isAuthenticated}
                    color={videos[2]?.color || ""}
                    apiType={apiType}
                    onReplace={afterCRUDVideo}
                    onChangeColor={afterCRUDVideo}
                />
            </div>
            <div className="empty-cell">
                <div className="light-cell"></div>
                <div className="light-cell"></div>
                <div className="light-cell"></div>
                <div className="light-cell"></div>
                <div className="light-cell"></div>
            </div>
            <div className="empty-cell"></div>
            <div className="logo-cell">
                {/*<img src="./Color_Grading.png" alt=""></img>*/}
                <p>Color Grading by</p>
            </div>
            <div className="empty-cell"></div>
            <div className="empty-cell">
                <div className="light-cell"></div>
                <div className="light-cell"></div>
                <div className="light-cell"></div>
                <div className="light-cell"></div>
                <div className="light-cell"></div>
            </div>

            <div className="empty-cell">
                <MainCard
                    index={3}
                    videoId={extractVideoId(videos[3]?.link || "")}
                    flippedIndex={flippedIndex}
                    setFlippedIndex={setFlippedIndex}
                    setCardRef={setCardRef}
                    auth={isAuthenticated}
                    color={videos[3]?.color || ""}
                    apiType={apiType}
                    onReplace={afterCRUDVideo}
                    onChangeColor={afterCRUDVideo}
                />
            </div>
            <div className="empty-cell">
                <div className="light-cell"></div>
                <div className="light-cell"></div>
                <div className="light-cell"></div>
                <div className="light-cell"></div>
                <div className="light-cell"></div>
            </div>
            <div className="empty-cell"></div>
            <div className="logo-cell">
                {/*<img src="./Sound_design.png" alt=""></img>*/}
                <p>Sound Editing by</p>
            </div>
            <div className="empty-cell"></div>
            <div className="empty-cell">
                <div className="light-cell"></div>
                <div className="light-cell"></div>
                <div className="light-cell"></div>
                <div className="light-cell"></div>
                <div className="light-cell"></div>
            </div>

            <div className="empty-cell">
                <MainCard
                    index={4}
                    videoId={extractVideoId(videos[4]?.link || "")}
                    flippedIndex={flippedIndex}
                    setFlippedIndex={setFlippedIndex}
                    setCardRef={setCardRef}
                    auth={isAuthenticated}
                    color={videos[4]?.color || ""}
                    apiType={apiType}
                    onReplace={afterCRUDVideo}
                    onChangeColor={afterCRUDVideo}
                />
            </div>
            <div className="empty-cell">
                <div className="light-cell"></div>
                <div className="light-cell"></div>
                <div className="light-cell"></div>
                <div className="light-cell"></div>
                <div className="light-cell"></div>
            </div>
            <div className="empty-cell"></div>
            <div className="logo-cell">
                {/*<img src="./VFX_1.png" alt=""></img>*/}
                <p>Visual Effects by</p>
            </div>
            <div className="empty-cell"></div>
            <div className="empty-cell">
                <div className="light-cell"></div>
                <div className="light-cell"></div>
                <div className="light-cell"></div>
                <div className="light-cell"></div>
                <div className="light-cell"></div>
            </div>

            <div className="empty-cell">
                <MainCard
                    index={5}
                    videoId={extractVideoId(videos[5]?.link || "")}
                    flippedIndex={flippedIndex}
                    setFlippedIndex={setFlippedIndex}
                    setCardRef={setCardRef}
                    auth={isAuthenticated}
                    color={videos[5]?.color || ""}
                    apiType={apiType}
                    onReplace={afterCRUDVideo}
                    onChangeColor={afterCRUDVideo}
                />
            </div>
            <div className="empty-cell">
                <div className="light-cell"></div>
                <div className="light-cell"></div>
                <div className="light-cell"></div>
                <div className="light-cell"></div>
                <div className="light-cell"></div>
            </div>
            <div className="empty-cell"></div>
            <div className="logo-cell">
                {/*<img src="./Written_story.png" alt=""></img>*/}
                <p>Written by</p>
            </div>
            <div className="empty-cell"></div>
            <div className="empty-cell">
                <div className="light-cell"></div>
                <div className="light-cell"></div>
                <div className="light-cell"></div>
                <div className="light-cell"></div>
                <div className="light-cell"></div>
            </div>
            <div className="empty-cell">
                <MainCard
                    index={6}
                    videoId={extractVideoId(videos[6]?.link || "")}
                    flippedIndex={flippedIndex}
                    setFlippedIndex={setFlippedIndex}
                    setCardRef={setCardRef}
                    auth={isAuthenticated}
                    color={videos[6]?.color || ""}
                    apiType={apiType}
                    onReplace={afterCRUDVideo}
                    onChangeColor={afterCRUDVideo}
                />
            </div>
            <div className="empty-cell">
                <div className="light-cell"></div>
                <div className="light-cell"></div>
                <div className="light-cell"></div>
                <div className="light-cell"></div>
                <div className="light-cell"></div>
            </div>
        </div>
    );
};

export default MainTemplate;
