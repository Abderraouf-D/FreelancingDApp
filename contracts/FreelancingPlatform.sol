// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract FreelancingPlatform {
    struct Offer {
        uint id;
        string title;
        string description;
        uint price;
        uint deadline;
        address client;
        address freelancer;
        bool isAccepted;
        bool isDone;
        bool isCancelled;
        bool isSubmitted;
        uint createdAt;
        string workUrl;
        bool isDisputed;
    }

    struct Client {
        address clientAddress;
        string name;
        uint rating;
        bool isRegistered;
    }

    struct Freelancer {
        address freelancerAddress;
        string name;
        string skills;
        uint rating;
        bool isRegistered;
    }

    uint private offerIdCounter;
    mapping(uint => Offer) public offers;
    mapping(address => Client) public clients;
    mapping(address => Freelancer) public freelancers;
    uint[] public offerIds;

    // Modifier to restrict access to the client who created the offer
    modifier onlyClient(uint _offerId) {
        require(
            offers[_offerId].client == msg.sender,
            "Only the client can perform this action"
        );
        _;
    }

    // Modifier to restrict access to the freelancer who accepted the offer
    modifier onlyFreelancer(uint _offerId) {
        require(
            offers[_offerId].freelancer == msg.sender,
            "Only the assigned freelancer can perform this action"
        );
        _;
    }

    modifier offerExists(uint _offerId) {
        require(offers[_offerId].client != address(0), "Offer does not exist");
        _;
    }

    function registerClient(string memory _name) public {
        require(
            !clients[msg.sender].isRegistered,
            "Already registered as client"
        );
        clients[msg.sender] = Client(msg.sender, _name, 0, true);
    }

    function registerFreelancer(
        string memory _name,
        string memory _skills
    ) public {
        require(
            !freelancers[msg.sender].isRegistered,
            "Already registered as freelancer"
        );
        freelancers[msg.sender] = Freelancer(
            msg.sender,
            _name,
            _skills,
            0,
            true
        );
    }

    function createOffer(
        string memory _title,
        string memory _description,
        uint _deadline
    ) public payable {
        require(msg.value > 0, "Price must be greater than 0");
        require(_deadline > block.timestamp, "Deadline must be in the future");

        uint _offerId = offerIdCounter;

        offers[_offerId] = Offer({
            id: _offerId,
            title: _title,
            description: _description,
            price: msg.value,
            deadline: _deadline,
            client: msg.sender,
            freelancer: address(0),
            isAccepted: false,
            isDone: false,
            isCancelled: false,
            isSubmitted: false,
            createdAt: block.timestamp,
            workUrl: "",
            isDisputed: false
        });

        offerIds.push(_offerId);

        offerIdCounter++;
    }

    function submitWork(
        uint _offerId,
        string memory _url
    ) public offerExists(_offerId) onlyFreelancer(_offerId) {
        Offer storage offer = offers[_offerId];
        require(!offer.isDone, "Work already approved");

        offer.isSubmitted = true;
        offer.workUrl = _url;
    }

    function cancelOffer(
        uint _offerId
    ) public offerExists(_offerId) onlyClient(_offerId) {
        Offer storage offer = offers[_offerId];

        require(!offer.isAccepted, "Cannot cancel, offer already accepted");
        require(!offer.isCancelled, "Offer already cancelled");

        offer.isCancelled = true;

        (bool sent, ) = payable(msg.sender).call{value: offer.price}("");
        require(sent, "Failed to refund Ether");
    }

    function acceptOffer(uint _offerId) public offerExists(_offerId) {
        Offer storage offer = offers[_offerId];

        require(!offer.isAccepted, "Offer already accepted");

        offer.freelancer = msg.sender;
        offer.isAccepted = true;
    }

    function markAsDone(
        uint _offerId
    ) public offerExists(_offerId) onlyClient(_offerId) {
        Offer storage offer = offers[_offerId];

        require(offer.isAccepted, "Offer must be accepted first");
        require(!offer.isDone, "Offer already completed");

        offer.isDone = true;

        // Transfer the funds held in escrow to the freelancer
        (bool sent, ) = payable(offer.freelancer).call{value: offer.price}("");
        require(sent, "Failed to send Ether");
    }

    function raiseDispute(uint _offerId) public offerExists(_offerId) {
        Offer storage offer = offers[_offerId];
        require(
            msg.sender == offer.client || msg.sender == offer.freelancer,
            "Only parties can dispute"
        );
        require(offer.isAccepted, "Offer not accepted yet");
        require(!offer.isDone, "Already completed");
        require(!offer.isCancelled, "Already cancelled");
        require(!offer.isDisputed, "Already disputed");

        offer.isDisputed = true;
    }

    function getAllOffers() public view returns (Offer[] memory) {
        Offer[] memory allOffers = new Offer[](offerIdCounter);
        for (uint i = 0; i < offerIdCounter; i++) {
            allOffers[i] = offers[i];
        }
        return allOffers;
    }
}
