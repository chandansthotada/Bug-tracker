const mongoose = require('mongoose');
const Issue = require('../models/Issue');

const ensureValidId = (id) => mongoose.Types.ObjectId.isValid(id);

exports.getIssues = async (req, res, next) => {
  try {
    const query = { createdBy: req.user._id };
    if (req.query.status) query.status = req.query.status;
    if (req.query.priority) query.priority = req.query.priority;
    if (req.query.search) {
      query.$or = [
        { title: { $regex: req.query.search, $options: 'i' } },
        { description: { $regex: req.query.search, $options: 'i' } },
      ];
    }

    const issues = await Issue.find(query).populate('createdBy', 'name email').sort({ createdAt: -1 });
    return res.json(issues);
  } catch (err) {
    return next(err);
  }
};

exports.getIssueStats = async (req, res, next) => {
  try {
    const stats = await Issue.aggregate([
      { $match: { createdBy: req.user._id } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);
    return res.json(stats);
  } catch (err) {
    return next(err);
  }
};

exports.getIssue = async (req, res, next) => {
  try {
    if (!ensureValidId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid issue id' });
    }

    const issue = await Issue.findOne({
      _id: req.params.id,
      createdBy: req.user._id,
    }).populate('createdBy', 'name email');
    if (!issue) return res.status(404).json({ message: 'Issue not found' });
    return res.json(issue);
  } catch (err) {
    return next(err);
  }
};

exports.createIssue = async (req, res, next) => {
  try {
    const issue = await Issue.create({
      title: req.body.title,
      description: req.body.description,
      priority: req.body.priority,
      status: req.body.status,
      createdBy: req.user._id,
    });
    return res.status(201).json(issue);
  } catch (err) {
    return next(err);
  }
};

exports.updateIssue = async (req, res, next) => {
  try {
    if (!ensureValidId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid issue id' });
    }

    const issue = await Issue.findById(req.params.id);
    if (!issue) return res.status(404).json({ message: 'Issue not found' });
    if (issue.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You cannot modify this issue' });
    }

    ['title', 'description', 'priority', 'status'].forEach((field) => {
      if (req.body[field] !== undefined) issue[field] = req.body[field];
    });
    await issue.save();
    return res.json(issue);
  } catch (err) {
    return next(err);
  }
};

exports.deleteIssue = async (req, res, next) => {
  try {
    if (!ensureValidId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid issue id' });
    }

    const issue = await Issue.findById(req.params.id);
    if (!issue) return res.status(404).json({ message: 'Issue not found' });
    if (issue.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You cannot delete this issue' });
    }

    await issue.deleteOne();
    return res.json({ message: 'Issue deleted' });
  } catch (err) {
    return next(err);
  }
};
