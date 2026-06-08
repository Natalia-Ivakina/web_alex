import React, {useState, useEffect, useRef} from "react";
import {useQuery, useQueryClient} from "@tanstack/react-query";
import {loadHomeVideos} from "../services/videoService";
import MainCard from "./MainCard";
import {useAuth} from "../contexts/AuthContext";
import "../styles/VideoCardMain.css";
import "../styles/Home.css";
import DesktopHome from "./DesktopHome";
import MobileHome from "./MobileHome";

const MainTemplate = ({apiType}) => {
    const {isAuthenticated} = useAuth();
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

    useEffect(() => {
        document.documentElement.classList.add("home-page");
        document.body.classList.add("home-page");
        return () => {
            document.documentElement.classList.remove("home-page");
            document.body.classList.remove("home-page");
        };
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

    return isSmallScreen
    ? <MobileHome
        renderCard={renderCard}
        isPaused={isPaused}
        pause={pause}
        play={play}
        flippedIndex={flippedIndex}
        lightCellCount={lightCellCount}
        leftColumnRef={leftColumnRef}
    />
    : <DesktopHome
        renderCard={renderCard}
        isPaused={isPaused}
        pause={pause}
        play={play}
        flippedIndex={flippedIndex}
    />;
};

export default MainTemplate;
